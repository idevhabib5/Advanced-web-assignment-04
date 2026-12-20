export type Course = {
  code: string;
  title: string;
  enrolled: number;
  capacity: number;
  department: string;
};

export type CoursesResponse = {
  data: Course[];
};
