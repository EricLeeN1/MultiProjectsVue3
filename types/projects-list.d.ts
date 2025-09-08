declare module "@/projects-list.json" {
  export interface ProjectsList {
    projects: string[];
    generatedAt: string;
  }
  const data: ProjectsList;
  export default data;
}
