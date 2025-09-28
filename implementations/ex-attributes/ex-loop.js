import exAttribute from "../../framework/base/ex-attribute.js";
import { scope } from "../../framework/state-engine/scope.js";
import detachedElementContainer from "../../framework/dom/detached-element-container.js";
import { coreCommunicator } from "../../framework/state-engine/core-communicator.js";

const declarationOperators = [
    "let",
    "const",
    "var"
];

class exLoop extends exAttribute {
    #duplicatedItems = [];
    #originalElement = null;
    #toDuplicate = null;
    #documentElement = null;
    simpleValue = true;
    initialHtml = "";

    init(){
        let data=this.binding;
        let words = data.split(" ");
        if (!declarationOperators.some(x=>x === data.substring(0, data.indexOf(" ")) || words.length < 3)){
            throw `Invalid loop query.`;
        }
        let variableName = words[1];

        let query = `(() => { let result = [];
            for (${data})
            {
                result.push(${variableName});
            }
            return result;
        })()`;
        coreCommunicator.pathMonitoringIndicator = true;
        let monitorSubscription = coreCommunicator.pathAccessedObservable.subscribe((path) => {
            this.boundPaths.add(path);
        });
        this.scope.$(query);
        coreCommunicator.pathMonitoringIndicator = false;
        monitorSubscription.unsubscribe();
    }
    /**
     * 
     * @param {string} data 
     * @returns 
     */
    dataCallback(data) {
        data = data.trim();
        let words = data.split(" ");
        if (!declarationOperators.some(x=>x === data.substring(0, data.indexOf(" ")) || words.length < 3)){
            throw `Invalid loop query.`;
        }
        let variableName = words[1];

        let query = `(() => { let result = [];
            for (${data})
            {
                result.push(${variableName});
            }
            return result;
        })()`;
        let loopArray = this.scope.$(query);
        if (!this.#originalElement) {
            let childContext = this.scope._target || {};
            childContext[variableName] = {};

            this.#originalElement = this.element;
            this.#toDuplicate = this.element.cloneNode(true);
            this.#toDuplicate.removeAttribute("ex-repeat");
            detachedElementContainer.addElement(this.element.parentElement, this);
            this.#documentElement = this.element.parentElement;
            this.element.style.display = "none";
        }
        for (let toRemove of this.#duplicatedItems) {
            this.element.parentElement.removeChild(toRemove);
        }
        this.#duplicatedItems = [];

        if (!Array.isArray(loopArray)) {
            console.log("Loop value is not an array.");
            return;
        }

        for (let index = 0; index < loopArray.length; index++) {
            let loopItem = loopArray[index];
            let toAdd = this.#toDuplicate.cloneNode(true);
            let childContext = this.scope._target || {};
            childContext[variableName] = loopItem;
            toAdd.scope = new scope({...childContext});
            this.#documentElement.appendChild(toAdd);
            this.#duplicatedItems.push(toAdd);
        }
    }
    disconnectedCallback() {

    }
}

export default exLoop;