import React, { useEffect, useState } from "react";
import { ArrowRight, Star } from "lucide-react";
import { supabase } from "../supabase";
import { queryMentors } from "../lib/compat";
import { getInitials, toTitleCase } from "../lib/formatters";

export interface FeaturedMentor {
  id: string;
  full_name: string;
  profile_photo_url: string | null;
  college_name: string | null;
  current_organization: string | null;
  branch: string | null;
  exam_category: string | null;
  areas_of_expertise: string[] | null;
  rating: number | null;
}

/** Real, approved mentors for the landing page, and how many there are in all. */
export function useFeaturedMentors() {
  const [mentors, setMentors] = useState<FeaturedMentor[]>([]);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    queryMentors((hasArchived) => {
      const query = supabase
        .from("mentors_public")
        .select("id, full_name, profile_photo_url, college_name, current_organization, branch, exam_category, areas_of_expertise, rating")
        .not("profile_photo_url", "is", null)
        .neq("profile_photo_url", "")
        .order("rating", { ascending: false, nullsFirst: false })
        .limit(4);
      return hasArchived ? query.eq("is_archived", false) : query;
    }).then(({ data }) => setMentors((data as FeaturedMentor[]) || []));
    queryMentors((hasArchived) => {
      const query = supabase.from("mentors_public").select("id", { count: "exact" }).limit(1);
      return hasArchived ? query.eq("is_archived", false) : query;
    }).then(({ count }) => setTotal(count || 0));
  }, []);
  return { mentors, total };
}

export const mentorPlace = (mentor: FeaturedMentor) => [mentor.current_organization || mentor.college_name, mentor.branch].filter(Boolean).join(" · ");

/** The photo, over the initials that show while it loads or when it is gone. */
export const MentorPhoto: React.FC<{ mentor: FeaturedMentor; className: string }> = ({ mentor, className }) => (
  <span className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-[#34d399] to-[#059669] font-display font-extrabold text-white ${className}`}>
    <span aria-hidden="true">{getInitials(mentor.full_name)}</span>
    {mentor.profile_photo_url && (
      <img src={mentor.profile_photo_url} alt="" onError={(e) => { e.currentTarget.hidden = true; }} className="absolute inset-0 h-full w-full object-cover object-top" />
    )}
  </span>
);

/** The section stays hidden when there is nobody to show. */
export const FeaturedMentors: React.FC<{ mentors: FeaturedMentor[]; setActiveTab: (tab: string) => void }> = ({ mentors, setActiveTab }) => {
  if (mentors.length === 0) return null;
  return (
    <section id="mentors" className="band bg-background">
      <div className="band-inner">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="label">Mentors</p>
            <h2 className="display-2 mt-3">Meet people a few steps ahead of you</h2>
          </div>
          <button onClick={() => setActiveTab("find-mentor")} className="btn-line shrink-0">See all mentors</button>
        </div>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {mentors.map((mentor) => (
            <li key={mentor.id}>
              <button onClick={() => setActiveTab(`mentor-profile/${mentor.id}`)}
                className="tile group flex h-full w-full items-start gap-4 p-6 text-left transition-colors hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                <MentorPhoto mentor={mentor} className="h-20 w-20 rounded-[16px] text-xl" />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg font-bold leading-snug">{toTitleCase(mentor.full_name)}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{mentorPlace(mentor)}</span>
                  <span className="mt-3 flex items-center gap-3 text-sm">
                    {mentor.rating ? (
                      <span className="flex items-center gap-1 font-bold text-primary">
                        <Star size={15} className="fill-current" aria-hidden="true" /><span className="sr-only">Rated</span> {Number(mentor.rating).toFixed(1)}
                      </span>
                    ) : null}
                    <span className="flex items-center gap-1 font-semibold text-primary">View profile <ArrowRight size={14} aria-hidden="true" /></span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
