export type CampusCourseEnrollment = {
  id: string;
  title: string;
  href: string;
  status: 'enrolled' | 'in-progress' | 'completed';
  lastActivityAt: number;
};

// The campus UI starts empty until there is an enrollment source.
export const initialCourseEnrollments: readonly CampusCourseEnrollment[] = [];

export function sortCampusCourses(courses: readonly CampusCourseEnrollment[]) {
  return courses.toSorted((a, b) => b.lastActivityAt - a.lastActivityAt);
}

export function recentCampusCourses(courses: readonly CampusCourseEnrollment[]) {
  return sortCampusCourses(courses.filter(({ status }) => status === 'in-progress')).slice(0, 3);
}
