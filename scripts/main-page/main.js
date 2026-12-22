import { ProjectManager } from "../../data/project.js";

ProjectManager.loadFromStorage();
ProjectManager.renderProjectList();

document.querySelector('.js-project-add-button').addEventListener('click', () =>{
    console.log("Added a new project");
    const newProject = ProjectManager.createNewProject();
    console.log(newProject);
})