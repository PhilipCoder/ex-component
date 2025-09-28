import exAttribute from "../../framework/base/ex-attribute.js";
import { getHashValues } from "../../framework/ui/hashRoute.js";
import { appendIs } from "../../framework/ui/appendIs.js";

let cachedHtml = {};

class exInclude extends exAttribute {
    hashChangeEvent = null;
    async onConnected(){
        this.hashChangeEvent = window.addEventListener('hashchange', (event) => {this.dataCallback(this.getData())});
    }

    async dataCallback(data) {
        let path = null;
        if (typeof(data) === "object" ){
            let routeValues = getHashValues();
            for (let pathProp of Object.keys(data)){
                if (pathProp == routeValues.path ){
                    path = data[pathProp];
                    break;
                }
            }
            if (path == null){
                this.element.getRootElement().innerHTML = "404: Route not mapped.";
                return;
            }
        }
        else
        {
            path = this.binding.replaceAll("'","");
        }
        let html = '';
        if (cachedHtml[path]){
            html = cachedHtml[path];
            this.element.getRootElement().innerHTML = html;
            return
        }
        const htmlRequest = new Request(path); 
        const response = await fetch(htmlRequest);
        if (response.ok){
            let html = await response.text();
            cachedHtml[path] ??= appendIs(html);
            html = cachedHtml[path];
            this.element.getRootElement().innerHTML = html;
        }
    }

    onDisconnected(){
        window.removeEventListener('hashchange', this.hashChangeEvent);
    }
}

export default exInclude;