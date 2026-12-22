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
                    <div class = "project-card-title"> 
                        <div class = "project-title-text | js-project-title-text-${project.projectId}" contenteditable="true" 
                        spellcheck = "false">${project.projectName}</div> 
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
                </div>
            `
            containerHTML += projectHTML;
        });
        projectContainer.innerHTML = containerHTML;
        // Project card functionality
        this.projectStorage.forEach((project, index) => {
            // Select Project
            document.querySelector(`.js-project-card-${project.projectId}`).addEventListener('click', () => {
                project.renderTaskList();
            })
            // Select Date
            const dateInput = document.querySelector(`.js-due-date-input-${project.projectId}`);
            dateInput.addEventListener('change', () => {
                project.dueDate = dayjs(dateInput.value);
                this.renderProjectList();
            });
            document.querySelector(`.js-due-date-button-${project.projectId}`).addEventListener('click', (event) => {
                event.stopPropagation();  
                dateInput.showPicker();    
            });
            // Subtask count
            let totalSubtask = 0;
            project.taskList.forEach((task, index) => {
                totalSubtask += task.subtaskList.length;
            })
            const subtaskCountElement = document.querySelector(`.js-subtask-count-${project.projectId}`)
            const checkBoxElement = document.querySelector(`.js-project-card-square-check-${project.projectId}`)
            if(totalSubtask){
                subtaskCountElement.innerHTML = `0/${totalSubtask}`;
                checkBoxElement.style.opacity = 1;
            }
            else{
                subtaskCountElement.innerHTML = ``;
                checkBoxElement.style.opacity = 0;
            }
            // Renaming project name
            const title = document.querySelector(`.js-project-title-text-${project.projectId}`);
            title.addEventListener('click', (event) =>{
                event.stopPropagation()
            })
            title.addEventListener('blur', () => {
                project.projectName = title.textContent.trim(); // Remove start and end spaces of string
                window.getSelection().removeAllRanges(); // Remove blue selection
            });
            title.addEventListener('keydown', (event) => {
                if (event.key === 'Enter') {
                    event.preventDefault();   // no new line
                    title.blur();             // finish editing, which saves
                }
            });
            title.addEventListener('beforeinput', (event) => {
                if (!event.data) return;   // allow deleting
                const selected = window.getSelection().toString().length;
                const newLength = title.textContent.length - selected + event.data.length;
                if (newLength > 30) {
                    event.preventDefault();   // block the typing
                }
            });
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
                        <div contenteditable="true" class = "task-card-content | 
                            js-task-card-content-${task.taskId}" spellcheck = "false">${task.taskName}</div>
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
            // Renaming task
            const title = document.querySelector(`.js-task-card-content-${task.taskId}`);
            title.addEventListener('click', (event) =>{
                event.stopPropagation()
            })
            title.addEventListener('blur', () => {
                task.taskName = title.textContent.trim(); // Remove start and end spaces of string
                window.getSelection().removeAllRanges(); // Remove blue selection
            });
            title.addEventListener('keydown', (event) => {
                if (event.key === 'Enter') {
                    event.preventDefault();   // no new line
                    title.blur();             // finish editing, which saves
                }
            });
            title.addEventListener('beforeinput', (event) => {
                if (!event.data) return;   // allow deleting
                const selected = window.getSelection().toString().length;
                const newLength = title.textContent.length - selected + event.data.length;
                if (newLength > 60) {
                    event.preventDefault();   // block the typing
                }
            });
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
        ProjectManager.renderProjectList();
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

