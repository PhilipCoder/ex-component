import exAttribute from "../../framework/base/ex-attribute.js";

let proxyIdSymbol = Symbol.for("proxyIdSymbol");
class exValue extends exAttribute {
    dataCallback(data) {
        this.element._value = data;
        data = data && typeof (data) === "object" && data[proxyIdSymbol] ? data[proxyIdSymbol] : data;
        this.element.value = data;
        if (typeof(data) === "object"){
            for(let key of Object.keys(data)){
                this.element.data[key] = data[key];
            }
        }
        this.element.dataCallback?.();
        this.element.parentElement?.refreshModel?.();
    }
}

export default exValue;