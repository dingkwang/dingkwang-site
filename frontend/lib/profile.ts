import data from "@/content/profile.json";

export interface Project {
  name: string;
  description: string;
  tags: string[];
  repo?: string;
  url?: string;
  highlight?: string;
}

export interface Profile {
  name: string;
  title: string;
  summary: string;
  highlights: string[];
  previously: string;
  links: { label: string; href: string }[];
  projectGroups: { name: string; projects: Project[] }[];
  techStack: { name: string; items: string[] }[];
}

export const profile: Profile = data;
