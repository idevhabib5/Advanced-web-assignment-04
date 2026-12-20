import type { Course } from "@/lib/types";

/** In-app CRS seed data so the zip runs without an external API process. */
export const COURSES: Course[] = [
  {
    code: "CSC337",
    title: "Advanced Web Technologies",
    enrolled: 42,
    capacity: 50,
    department: "CS",
  },
  {
    code: "CSC241",
    title: "Object Oriented Programming",
    enrolled: 48,
    capacity: 50,
    department: "CS",
  },
  {
    code: "CSC102",
    title: "Introduction to Computing",
    enrolled: 50,
    capacity: 50,
    department: "CS",
  },
  {
    code: "EEE231",
    title: "Electronics I",
    enrolled: 35,
    capacity: 45,
    department: "EE",
  },
  {
    code: "EEE341",
    title: "Digital Signal Processing",
    enrolled: 20,
    capacity: 40,
    department: "EE",
  },
  {
    code: "MTH242",
    title: "Differential Equations",
    enrolled: 55,
    capacity: 60,
    department: "MS",
  },
  {
    code: "HUM111",
    title: "Pakistan Studies",
    enrolled: 80,
    capacity: 100,
    department: "HU",
  },
  {
    code: "BSE310",
    title: "Software Design Patterns",
    enrolled: 28,
    capacity: 35,
    department: "SE",
  },
];

export const DEPARTMENTS = ["CS", "EE", "MS", "HU", "SE"] as const;

export type Department = (typeof DEPARTMENTS)[number];
