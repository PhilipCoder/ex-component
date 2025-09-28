export default (container) => {
    const state = container.mainState;
    let scope = {
        addEntry: () => {
            state.entries.push({ ...state.formValues });
            scope.clearEntry();
        },
        clearEntry: () => {
            Object.assign(state.formValues, state.blankToDoEntry);
        },
        deleteEntry: (entry) => {
            state.entries.splice(state.entries.indexOf(entry), 1);
        },
        editEntry: (entry) => {
            Object.assign(state.formValues, entry);
            state.editingEntry = entry;
        },
        comitChanges: () => {
            Object.assign(state.editingEntry, state.formValues);
            state.editingEntry = null;
            scope.clearEntry();
        }
    }
    return scope;
};