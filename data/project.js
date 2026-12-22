// Modules
import dayjs from 'https://unpkg.com/dayjs@1.11.10/esm/index.js';

// Classes
export const ProjectManager = {
    projectStorage: [],
    createNewProject(){
        const newProject = new Project;
        this.projectStorage.push(newProject);

        this.renderProjectList();
        newProject.renderTaskList();
        return newProject; 
    },
    renderProjectList(){
        const projectContainer = document.querySelector('.js-sidebar-project-container');
        
        let containerHTML = ``;
        this.projectStorage.forEach((project, index) => {
            const projectHTML =`
                <div class = "project-card | js-project-card-${project.projectId}"> 
                    <div class = "project-card-title"> ${project.projectName} </div>
                    <div class = "project-card-detail"> 
                        <div class = "project-card-due-date"> 
                            <div class = "project-card-clock"></div>
                            19 Jan 2027 
                        </div>
                        <div class = "project-card-check-count">
                            <div class = "project-card-square-check"></div>
                             0/1 
                        </div>
                    </div>
                </div>
            `
            containerHTML += projectHTML;
        });
        projectContainer.innerHTML = containerHTML;
        this.projectStorage.forEach((project, index) => {
            document.querySelector(`.js-project-card-${project.projectId}`).addEventListener('click', () => {
                project.renderTaskList();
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
                        <div class = "task-card-content">${task.taskName}</div>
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
        // Rendering each subtask after HTML insert
        this.taskList.forEach((task) => {
            task.renderSubtaskList();
        });
        // Add button functionality for task
        document.querySelector(`.js-task-card-add-${this.projectId}`).addEventListener('click',() => {
            this.createNewTask();
        })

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
    }
    renderSubtaskList(){
        const subtaskContainer = document.querySelector(`.js-task-card-${this.taskId} .subtask-container`);
        let containerHTML = ``;
        let subtaskHTML = ``
        this.subtaskList.forEach((subtask, index) => {
            // Insert each subtask's detail
            subtaskHTML += `
                <div class = "subtask-item"> 
                    <div class = "subtask-false"> </div>
                    ${subtask.subtaskName}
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
    }
}

class Subtask {
    constructor(){
        this.subtaskId = crypto.randomUUID();
        this.subtaskName = 'New subtask'
    }
    subtaskId;
    subtaskName;
}

// Functions

