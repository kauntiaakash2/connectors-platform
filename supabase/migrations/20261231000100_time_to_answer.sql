-- =============================================================================
-- Run after 20261229000100. Idempotent, one transaction.
--
-- A request closed 48 hours after it was sent, often before the mentor had seen
-- it, and could then no longer be accepted or declined. Mentors now have 14 days,
-- and 14 days to agree on a time after accepting.
-- =============================================================================
BEGIN;

-- As in 20261227000100, with the two periods changed.
CREATE OR REPLACE FUNCTION public.guard_booking_requests()
RETURNS trigger LANGUAGE plpgsql SET search_path = ''
AS $$
DECLARE
  req      public.booking_requests%ROWTYPE;
  terms    record;
  mins     int;
  start_at timestamptz;
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') OR public.app_is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.student_id := auth.uid();
    NEW.requested_duration_minutes := coalesce(NEW.requested_duration_minutes, 30);
    IF NEW.requested_duration_minutes NOT BETWEEN 5 AND 240 THEN
      RAISE EXCEPTION 'Invalid session duration.';
    END IF;
    IF length(NEW.initial_message) > 2000 THEN
      RAISE EXCEPTION 'Message is too long (2000 characters maximum).';
    END IF;
    SELECT * INTO terms FROM public.app_booking_terms(NEW.mentor_id, NEW.student_id, NEW.id, NEW.requested_duration_minutes);
    IF NOT terms.available THEN
      RAISE EXCEPTION 'This mentor is not accepting requests.';
    END IF;
    IF terms.own_profile THEN
      RAISE EXCEPTION 'You cannot book a session with yourself.';
    END IF;
    IF terms.is_paid AND terms.amount IS NULL THEN
      RAISE EXCEPTION 'This mentor does not offer that session length.';
    END IF;

    NEW.status                     := 'pending';
    NEW.payment_status             := 'not_required';
    NEW.amount_due                 := NULL;
    NEW.is_free_intro              := false;
    NEW.razorpay_order_id          := NULL;
    NEW.razorpay_payment_id        := NULL;
    NEW.meet_link                  := NULL;
    NEW.confirmed_date             := NULL;
    NEW.confirmed_time             := NULL;
    NEW.confirmed_duration_minutes := NULL;
    NEW.platform_fee               := NULL;
    NEW.mentor_payout              := NULL;
    NEW.payout_reference           := NULL;
    NEW.payout_paid_at             := NULL;
    NEW.payment_due_at             := NULL;
    NEW.student_outcome            := NULL;
    NEW.mentor_outcome             := NULL;
    NEW.needs_review               := false;
    NEW.reminder_sent              := false;
    NEW.reminder_24h_sent          := false;
    NEW.feedback_requested_at      := NULL;
    NEW.last_reminded_at           := NULL;
    NEW.created_at                 := now();
    NEW.updated_at                 := now();
    NEW.expires_at                 := now() + interval '14 days';
    RETURN NEW;
  END IF;

  -- UPDATE: only the mentor gets this far (see policies). Start from the stored
  -- row and apply only the changes a mentor may make; anything else is dropped.
  req := NEW;
  NEW := OLD;
  NEW.updated_at := now();

  IF req.status IS DISTINCT FROM OLD.status THEN
    IF OLD.status = 'pending' AND req.status IN ('accepted', 'declined') THEN
      IF OLD.expires_at < now() THEN
        RAISE EXCEPTION 'This request has expired.';
      END IF;
      NEW.status := req.status;
      IF req.status = 'accepted' THEN
        NEW.expires_at := now() + interval '14 days'; -- time to agree on a slot
      END IF;
    ELSIF OLD.status = 'accepted' AND req.status IN ('declined', 'time_confirmed') THEN
      NEW.status := req.status;
    ELSE
      RAISE EXCEPTION 'A session cannot go from "%" to "%".', OLD.status, req.status;
    END IF;
  END IF;

  IF NEW.status = 'time_confirmed' AND (
       OLD.status <> 'time_confirmed'
       OR req.confirmed_date IS DISTINCT FROM OLD.confirmed_date
       OR req.confirmed_time IS DISTINCT FROM OLD.confirmed_time) THEN
    IF req.confirmed_date IS NULL OR req.confirmed_time IS NULL THEN
      RAISE EXCEPTION 'Choose a date and time for the session.';
    END IF;
    start_at := public.app_ist_timestamp(req.confirmed_date::text, req.confirmed_time::text);
    IF start_at <= now() THEN
      RAISE EXCEPTION 'That date and time has already passed. Please choose a future time.';
    END IF;
    IF start_at > now() + interval '1 year' THEN
      RAISE EXCEPTION 'Please choose a date within the next year.';
    END IF;

    NEW.confirmed_date        := req.confirmed_date;
    NEW.confirmed_time        := req.confirmed_time;
    NEW.reminder_sent         := false;
    NEW.reminder_24h_sent     := false;
    NEW.feedback_requested_at := NULL;
    NEW.student_outcome       := NULL;
    NEW.mentor_outcome        := NULL;
    NEW.needs_review          := false;

    IF OLD.status <> 'time_confirmed' THEN
      mins := coalesce(OLD.requested_duration_minutes, req.confirmed_duration_minutes, 30);
      SELECT * INTO terms FROM public.app_booking_terms(OLD.mentor_id, OLD.student_id, OLD.id, mins);
      IF terms.is_paid AND terms.amount IS NULL THEN
        RAISE EXCEPTION 'No price is set for a % minute session. Please contact support.', mins;
      END IF;
      NEW.confirmed_duration_minutes := mins;
      NEW.payment_status             := terms.payment_status;
      NEW.amount_due                 := terms.amount;
      NEW.is_free_intro              := terms.is_free_intro;
    END IF;
    -- The slot is held for the student for a day, or until it starts.
    NEW.payment_due_at := CASE WHEN NEW.payment_status = 'pending'
                               THEN least(now() + interval '24 hours', start_at) END;
  END IF;

  IF req.meet_link IS DISTINCT FROM OLD.meet_link THEN
    IF NEW.status <> 'time_confirmed' THEN
      RAISE EXCEPTION 'Confirm the session time before adding a link.';
    END IF;
    IF NEW.payment_status NOT IN ('paid', 'not_required') THEN
      RAISE EXCEPTION 'The link can be added once the student has paid.';
    END IF;
    IF req.meet_link !~* '^https://[^\s<>"]+$' OR length(req.meet_link) > 500 THEN
      RAISE EXCEPTION 'Please use a valid https:// meeting link.';
    END IF;
    NEW.meet_link := req.meet_link;
  END IF;
  RETURN NEW;
END;
$$;

-- Requests that are still unanswered get the new period too, once.
DO $$ BEGIN
  IF (SELECT column_default FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'booking_requests' AND column_name = 'expires_at') LIKE '%14 days%' THEN
    RETURN;
  END IF;
  UPDATE public.booking_requests SET expires_at = greatest(expires_at, now() + interval '14 days')
  WHERE status IN ('pending', 'accepted');
  ALTER TABLE public.booking_requests ALTER COLUMN expires_at SET DEFAULT (now() + interval '14 days');
END $$;

COMMIT;
