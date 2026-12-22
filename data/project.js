// Modules
import dayjs from 'https://unpkg.com/dayjs@1.11.10/esm/index.js';
import { adjustEditable } from '../utils/editabletext.js';

// Classes
export const ProjectManager = {
    projectStorage: null,
    selectedProjectId: null, 
    createNewProject(){
        const newProject = new Project;
        this.projectStorage.push(newProject);
        
        this.selectedProjectId = newProject.projectId;

        // Rendering lists
        this.renderProjectList();
        newProject.renderTaskList();

        // Changing task list title
        document.querySelector('.task-section-title').textContent = `${newProject.projectName}`;

        // Save data
        ProjectManager.saveToStorage();
        return newProject; 
    },
    loadFromStorage(){
        const savedProjects = JSON.parse(localStorage.getItem('projects')) || [];

        this.projectStorage = savedProjects.map((savedProject) => {
            // Assigning project
            const project = Object.assign(new Project, savedProject);
            project.dueDate = dayjs(savedProject.dueDate);

            project.taskList = savedProject.taskList.map((savedTask) => {
                const task = Object.assign(new Task, savedTask);
                task.subtaskList = savedTask.subtaskList.map((savedSubtask) => {
                    return Object.assign(new Subtask, savedSubtask);
                });
                return task;
            });
            return project;
        });
    },
    saveToStorage(){
        localStorage.setItem('projects', JSON.stringify(this.projectStorage));
    },
    renderProjectList(){
        const projectContainer = document.querySelector('.js-sidebar-project-container');
        
        let containerHTML = ``;
        this.projectStorage.forEach((project, index) => {
            const projectHTML =`
                <div class = "project-card | js-project-card-${project.projectId}"> 
                    <div class = "project-card-title"> 
                        <div class = "project-title-text | js-project-title-text-${project.projectId}" contenteditable="true" 
                        spellcheck = "false"></div> 
                    </div>
                    <div class = "project-card-detail"> 
                        <div class = "project-card-due-date | js-due-date-button-${project.projectId}"> 
                            <div class = "project-card-clock"></div>
                            <input 
                                type="date" class="due-date-input | js-due-date-input-${project.projectId}" 
                                value="${project.dueDate.format('YYYY-MM-DD')}"
                            >
                            <div class="js-due-date-text-${project.projectId}"> 
                                ${project.dueDate.format('D MMM YYYY')} 
                            </div>
                        </div>
                        <div class = "project-card-check-count">
                            <div class = "project-card-square-check | js-project-card-square-check-${project.projectId}"></div>
                            <div class = "js-subtask-count-${project.projectId}"></div> 
                        </div>
                    </div>
                    <div class = "project-delete | js-project-delete-${project.projectId}"></div>
                </div>
            `
            containerHTML += projectHTML;
        });
        projectContainer.innerHTML = containerHTML;
        // Project card functionality
        this.projectStorage.forEach((project, index) => {
            // Select Project
            document.querySelector(`.js-project-card-${project.projectId}`).addEventListener('click', () => {
                this.selectedProjectId = project.projectId;
                project.renderTaskList();
                // Changing task list title
                document.querySelector('.task-section-title').textContent = `${project.projectName}`;
            })
            // Select Date
            const dateInput = document.querySelector(`.js-due-date-input-${project.projectId}`);
            dateInput.addEventListener('change', () => {
                if (!dateInput.value) return;
                project.dueDate = dayjs(dateInput.value);
                this.renderProjectList();

                // Save data
                this.saveToStorage();
            });
            document.querySelector(`.js-due-date-button-${project.projectId}`).addEventListener('click', (event) => {
                event.stopPropagation();  
                dateInput.showPicker();    
            });
            // Subtask count
            let totalSubtask = 0;
            let doneSubtask = 0;
            project.taskList.forEach((task, index) => {
                totalSubtask += task.subtaskList.length;
                doneSubtask += task.subtaskList.filter((subtask) => subtask.state).length;
            })
            const subtaskCountElement = document.querySelector(`.js-subtask-count-${project.projectId}`)
            const checkBoxElement = document.querySelector(`.js-project-card-square-check-${project.projectId}`)
            if(totalSubtask){
                subtaskCountElement.innerHTML = `${doneSubtask}/${totalSubtask}`;
                checkBoxElement.style.opacity = 1;
            }
            else{
                subtaskCountElement.innerHTML = ``;
                checkBoxElement.style.opacity = 0;
            }
            // Renaming project name
            const title = document.querySelector(`.js-project-title-text-${project.projectId}`);
            title.textContent = project.projectName;
            adjustEditable(title, 30, (newName) => { 
                project.projectName = newName; 
                if(project.projectId == this.selectedProjectId){
                    // Changing task list title
                    document.querySelector('.task-section-title').textContent = `${newName}`
                };

                // Save data
                ProjectManager.saveToStorage();
            });
            // Delete project
            document.querySelector(`.js-project-delete-${project.projectId}`).addEventListener('click',(event) => {
                event.stopPropagation();

                // Removal from html
                if (this.selectedProjectId === project.projectId) {
                    this.selectedProjectId = null;
                    document.querySelector('.task-section-container').innerHTML = '';
                    document.querySelector('.task-section-title').innerHTML = 'Task lists';
                }

                // Removal from data
                this.projectStorage.splice(index,1);
                this.renderProjectList();

                // Save data
                ProjectManager.saveToStorage();
            })
        })
    },

}

class Project {
    constructor(){
        this.projectName = 'New project';
        this.dueDate = dayjs();
        this.projectId = crypto.randomUUID();
    };
    projectId;
    projectName;
    dueDate;
    taskList = [];
    createNewTask(){
        const newTask = new Task;
        this.taskList.push(newTask);
        this.renderTaskList();

        // Save data
        ProjectManager.saveToStorage();
    };
    renderTaskList(){
        const taskContainer = document.querySelector('.task-section-container');
        let containerHTML = ``;
        let taskHTML = ``
        this.taskList.forEach((task, index) => {
            // Insert each task's details
            taskHTML += `
                <div class = "task-card | js-task-card-${task.taskId}">
                    <div class = "task-card-title"> 
                        <div class = "task-card-icon"></div>
                        <div contenteditable="true" class = "task-card-content | 
                            js-task-card-content-${task.taskId}" spellcheck = "false"></div>
                        <div class = "task-delete | js-task-delete-${task.taskId}"></div>
                    </div>
                    <div class = "subtask-container"> 
                    </div>
                </div>
            `
        });
        containerHTML += taskHTML;
        // Insert add task button
        containerHTML += 
        `
            <div class = "task-card-add | js-task-card-add-${this.projectId}"> 
                <div class = "task-card-add-title"> 
                    <div class = "task-card-add-icon"></div>
                    Add task...
                </div>
            </div>
        `; 
        taskContainer.innerHTML = containerHTML;
        // Add button functionality for task
        document.querySelector(`.js-task-card-add-${this.projectId}`).addEventListener('click',() => {
            this.createNewTask();
        })
        // Rendering each subtask after HTML insert
        this.taskList.forEach((task, index) => {
            task.renderSubtaskList();
            // Renaming task
            const title = document.querySelector(`.js-task-card-content-${task.taskId}`);
            title.textContent = task.taskName;
            adjustEditable(title, 60, (newName) => { task.taskName = newName; ProjectManager.saveToStorage();});

            // Delete task
            document.querySelector(`.js-task-delete-${task.taskId}`).addEventListener('click', () => {
                this.taskList.splice(index, 1);  
                this.renderTaskList();
                ProjectManager.renderProjectList(); 

                // Save data
                ProjectManager.saveToStorage();
            });
        });

    };
}

class Task {
    constructor(){
        this.taskName = 'New task';
        this.taskId = crypto.randomUUID();
    }

    taskId;
    taskName;
    subtaskList = [];
    createNewSubtask(){
        const newSubtask = new Subtask;
        this.subtaskList.push(newSubtask);
        this.renderSubtaskList();
        ProjectManager.renderProjectList();

        // Save data
        ProjectManager.saveToStorage();
    }
    renderSubtaskList(){
        const subtaskContainer = document.querySelector(`.js-task-card-${this.taskId} .subtask-container`);
        let containerHTML = ``;
        let subtaskHTML = ``
        this.subtaskList.forEach((subtask, index) => {
            // Insert each subtask's detail
            const subtaskTrueClass = (!subtask.state) ? '' : 'subtask-true';
            subtaskHTML += `
                <div class = "subtask-item"> 
                    <div class = "subtask-false | js-subtask-state-${subtask.subtaskId} | ${subtaskTrueClass}"> </div>
                    <div class = "subtask-content | js-subtask-content-${subtask.subtaskId}" contenteditable = "true" 
                    spellcheck = "false"></div>
                    <div class = "subtask-delete | js-subtask-delete-${subtask.subtaskId}"></div>
                </div>
            `
        });
        containerHTML += subtaskHTML;
        // Insert add subtask button
        containerHTML += `
            <div class = "subtask-add-item | js-subtask-add-item-${this.taskId}"> 
                <div class = "subtask-add-icon"></div>
                Add subtask...
            </div>
        `
        subtaskContainer.innerHTML = containerHTML;
        // Add button functionality for subtask
        document.querySelector(`.js-subtask-add-item-${this.taskId}`).addEventListener('click', () => {
            this.createNewSubtask();
        })
        // Subtask functionality
        this.subtaskList.forEach((subtask, index) => {
            // Renaming subtask
            const title = document.querySelector(`.js-subtask-content-${subtask.subtaskId}`)
            title.textContent = subtask.subtaskName;
            adjustEditable(title, 60, (newName) => { subtask.subtaskName = newName; ProjectManager.saveToStorage();});
            const subtaskStateButton = document.querySelector(`.js-subtask-state-${subtask.subtaskId}`);
            subtaskStateButton.addEventListener('click', (event) => {
                event.stopPropagation();
                if(!subtask.state){
                    subtask.state = true;
                    subtaskStateButton.classList.add("subtask-true");
                }
                else{
                    subtask.state = false
                    subtaskStateButton.classList.remove("subtask-true");
                }
                ProjectManager.renderProjectList();

                // Save data
                ProjectManager.saveToStorage();
            })
            // Removing subtask
            document.querySelector(`.js-subtask-delete-${subtask.subtaskId}`).addEventListener('click', () => {
                this.subtaskList.splice(index, 1);  
                this.renderSubtaskList();
                ProjectManager.renderProjectList(); 

                // Save data
                ProjectManager.saveToStorage();
            });
        })
    }
}

class Subtask {
    constructor(){
        this.subtaskId = crypto.randomUUID();
        this.subtaskName = 'New subtask';
        this.state = false;
    }
    subtaskId;
    subtaskName;
    state;
}

// Start


