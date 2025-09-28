import detachedElementContainer from "../dom/detached-element-container.js";
import { getComponentState } from "./helpers/scope-helpers.js";
import { scope } from "../state-engine/scope.js";
import elementAttributeManager from "./helpers/attributeActivator.js"
import { connectedQueue } from "../dom/connected-queue.js";

const exElementWrapper = (targetElement) => {

    if (targetElement.DOM !== undefined){
        return targetElement;
    }
    /**
     * Object containing values assigned via ex-data attributes.
     * @type {object}
     */
    targetElement.data = {};

    /**
     * Indicates if data bindings are simple bindings.
     * @type {object}
     */
    targetElement.dataBindings = {};

    /**
     * Path to the HTML template of the element that should be loaded into the InnerHTML
     */
    targetElement.templatePath = null;

    /**
     * Indicates if the scope should inherit from it's parent, behave as a lexical scope.
     */
    targetElement.shouldInheritScope = true;
    /**
     * If true a new scope will be created. If shouldInheritScope is true, a new scope will be created with the properties of the parent scope. Else an empty scope will be created.
     */
    targetElement.shouldCreateNewScope = false;
    /**
    * If set to true, the element will be a virtual element. 
    * Virtual elements are removed from the DOM as soon as they are connected. When the "onConnected" method resolves, the children of the element is added in it's place.
    */
    targetElement.isVirtual = false;

    targetElement.hasRendered = false;
    /**
     * Element DOM operations.
     */
    targetElement.DOM = {
        /**
         * Checks if the element is attached to the DOM
         * @returns true if the element is attached else false;
         */
        isAttached: () => {
            return detachedElementContainer.isAttached(this);
        },
        /**
         * Moves element instance to a container running in the background, allowing the element to run even while detached from the DOM.
         */
        persistInstance: () => {
            detachedElementContainer.addElement(this.parentElement, this)
        },
        /**
         * Removes the element from the DOM and replacing it with a comment. Comment is a bookmark to indicate where the element should be inserted when reattached.
         * @param {String} comment Bookmark comment. Can be anything.
         */
        detach: (comment = "Detached Element") => {
            detachedElementContainer.detach(this, comment);
        },
        /**
         * Attach the element to the DOM replacing the bookmark comment.
         */
        attach: () => {
            detachedElementContainer.attach(this);
        },
        /**
         * Replaces a detached element with another element.
         * @param {HTMLElement} replacement 
         */
        attachReplacement: (replacement) => {
            detachedElementContainer.attachReplacement(this, replacement);
        },
        /**
        * Replaces a detached element with another elements.
        * @param {Array<HTMLElement>} replacements 
        */
        attachReplacements: (replacements) => {
            detachedElementContainer.attachReplacements(this, replacements);
        }
    };

    /**
     *  System event when element attached to DOM 
     * @virtual
     */
    targetElement.onConnected = async function() { }

    targetElement.load = async function () {
        if (!this.isConnected) return;
        this._scope = this._scope ?? getComponentState(this);
        let originalInnerHtml = this.innerHTML;
        if (this.isVirtual) {
            this.innerHTML = "";
        }
        if (this.shouldCreateNewScope) {
            this.createScope(this.shouldCreateNewScope, this.shouldInheritScope);
        };
        await this.attributeManager.connectedCallback(this);
        if (this.isVirtual) this.DOM.detach();
        await this.onConnected?.();
        if (this.templatePath) {
            await this.loadHTML(this.templatePath, this.getRootElement());
            this.onLoaded(this);
        }
        if (this.isVirtual) {
            this.innerHTML = originalInnerHtml;
            this.DOM.attachReplacements(Array.from(this.children))
        };
        if (this.hasRendered) {
            return;
        }
        this.hasRendered = true;
    }

    /**
     * Callback when compenent is done loading template
     */
    targetElement.onLoaded = function (element) {

    }

    /**
     * System event when element connected to DOM 
     * DO NOT OVERRIDE. Use onConnected instead.
     * @protected
     */
    targetElement.connectedCallback = async function () {
        connectedQueue.addElement(this);
    }

    targetElement.loadHTML = async function (url, targetElement) {
        if (url) {
            const response = await fetch(new Request(url));
            if (response.ok) {
                let html = await response.text();
                (targetElement ?? this).innerHTML = html;
            }
        }
    }

    /**
     *  System event when element disconnected from DOM 
     * @virtual
     */
    targetElement.onDisconnected = async function () { }

    /**
     * System event when element disconnected to DOM 
     * DO NOT OVERRIDE. Use onDisconnected instead.
     * @protected
     */
    targetElement.disconnectedCallback = function () {
        this.onDisconnected?.();
        this.attributeManager.disconnectedCallback(this);
        detachedElementContainer.parentDisconnected(this);
    }


    /** @protected */
    targetElement.createScope = function (newScopeObjectInstance, shouldInheritScope, entriesToKeep = {}) {
        this._scope = newScopeObjectInstance ? new scope(shouldInheritScope ? ({ ...(this.scope?._target ?? {}) }) : entriesToKeep) : new scope(this.scope?._target ?? {});
    }
    /** @protected */
    targetElement.getRootElement = function () {
        if (!this.data.shadow)
            return this;
        let result = this.attachShadow({ mode: "open" });
        result.scope = this.scope;
        return result;
    }
    if (targetElement.scope){
        targetElement._scope = targetElement.scope;
    }
    try{
        Object.defineProperty(targetElement, "scope", {
            get: function () { return this._scope = this._scope ?? getComponentState(this); },
            set: function (value) { this._scope = value; }
        });

        Object.defineProperty(targetElement, "attributeManager", {
            get: function () { return this._attributeManager = this._attributeManager || new elementAttributeManager(); },
            set: function (value) { this._attributeManager = value; }
        });

        Object.defineProperty(targetElement, "hasScope", {
            get: function () { return !!this._scope; },
        });
    }catch(E)
    {
        debugger
    }

}


export default exElementWrapper;