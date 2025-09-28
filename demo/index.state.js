class indexState {
    entries = [];
    blankToDoEntry = {
        name: "",
        description: ""
    };
    formValues = {...this.blankToDoEntry};
    editingEntry = null;
}

export default indexState;