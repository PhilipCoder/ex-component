import exAttribute from "../../framework/base/ex-attribute.js";
import { getHashValues } from "../../framework/ui/hashRoute.js";
import { requestFunction } from "../../framework/ui/request.js";

class exRequest extends exAttribute {
    static Priority = 3;
    simpleValue=true
    constructor(element, binding){
        super(element, binding)
    }

    async onConnected() {
        this.element.style.display="none";
        let data = {};
        data.verb = this.element.getAttribute("verb");
        data.path = this.getData();
        data.result = this.element.getAttribute("result");
        data.func = this.element.getAttribute("func");
        data.auto = this.element.getAttribute("auto");
        data.field = this.element.getAttribute("field");

        data.verb ??= "GET";
        if (!data.path) {
            throw 'No path value defined for request.';
        }
      
        let request = requestFunction(data.path, data.verb);
        let requestMethod = async(query = data.query, body = data.body, headers = data.headers) =>{
            let result = await request(query, body, headers);
            data.field && this.scope.$(`${data.field} = result`, { result });
            return result;
        }
        if (data.func) this.scope.$(`${data.func} = request`, { request: requestMethod });
        let result = await request(data.query, data.body, data.headers);
        data.result && data.result(result);
        data.auto && data.field && this.scope.$(`${data.field} = result`, { result });
    }

    disconnectedCallback() {

    }
}

export default exRequest;