export function adjustEditable(content, maxLength, onSave){
    content.addEventListener('click', (event) => {
        event.stopPropagation(); // Stop click advancement to parent
    })
    content.addEventListener('blur', () => {
        onSave(content.textContent.trim());        // hand over the new name
        window.getSelection().removeAllRanges();
    })
    content.addEventListener('keydown', (event) => {
        if(event.key == "Enter"){
            event.preventDefault();   // no new line
            content.blur();             // finish editing, which saves
        }
    })
    content.addEventListener('beforeinput', (event) => {
        if (!event.data) return;   // allow deleting
        const selected = window.getSelection().toString().length;
        const newLength = content.textContent.length - selected + event.data.length;
        if (newLength > maxLength) {
            event.preventDefault();   // block the typing
        }
    });
}