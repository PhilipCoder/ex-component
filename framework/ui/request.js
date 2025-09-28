/**
 * Builds a query string from a given object.
 * @param {Object} userQuery - An object containing key-value pairs to be converted into a query string.
 * @returns {string} The generated query string, starting with '?', or an empty string if no parameters are provided.
 */
function buildQuery(userQuery){
    var query = [];
    for (var key in userQuery) {
        query.push(encodeURIComponent(key) + '=' + encodeURIComponent(userQuery[key]));
    }
    return (query.length ? '?' + query.join('&') : '');
}

/**
 * Sends a POST request to a specified URL with given parameters and headers.
 * @param {string} url - The endpoint URL.
 * @param {string} method - The HTTP method, typically 'POST'.
 * @param {Object} queryParameters - Query parameters to append to the URL.
 * @param {Object} parameterObj - The body of the request as key-value pairs.
 * @param {Object} headers - HTTP headers for the request.
 * @returns {Promise<Response>} A promise that resolves with the fetch response.
 */
function PostRequest(url, method, queryParameters, parameterObj, headers) {
    headers['Content-Type'] = 'application/json';
    let body = {};
    for (let key in parameterObj) {
        body = parameterObj[key];
    }
    url += buildQuery(queryParameters);
    return fetch(url, {
        method: method,
        mode: 'cors',
        body: JSON.stringify(parameterObj),
        headers: new Headers(headers)
    })
};

/**
 * Sends a GET request to a specified URL with given parameters and headers.
 * @param {string} url - The endpoint URL.
 * @param {string} method - The HTTP method, typically 'GET'.
 * @param {Object} parameters - Query parameters to append to the URL.
 * @param {Object} headers - HTTP headers for the request.
 * @returns {Promise<Response>} A promise that resolves with the fetch response.
 */
function GetRequest(url, method, parameters, headers) {
    headers['Content-Type'] = 'application/json';
    url += buildQuery(parameters);
    return fetch(url, {
        method: method,
        mode: 'cors',
        headers: new Headers(headers)
    });
};

/**
 * Creates a reusable function for making HTTP requests with predefined parameters.
 * @param {string} url - The base URL for the requests.
 * @param {string} [httpVerb="GET"] - The HTTP method (e.g., 'GET', 'POST', 'PUT', etc.).
 * @returns {(queryParameters:object, bodyParameters:object,urlParameters:object, headers:object) => Promise} 
 */
const requestFunction = function (url, httpVerb = "GET") {
    return (queryParameters = {}, bodyParameters = {},urlParameters = {}, headers = {}) => {
        return new Promise((resolve, reject) => {
            let uri = url;
            for (let uriParmaterName in urlParameters){
                uri = uri.replaceAll("{"+uriParmaterName+"}",urlParameters[uriParmaterName])
            }
            var promiseCall = httpVerb == "POST" || httpVerb == "PUT" || httpVerb == "PATCH" ?
                PostRequest(uri, httpVerb, queryParameters, bodyParameters, headers) :
                GetRequest(uri, httpVerb, queryParameters, headers);

            promiseCall.then(async response => {
                response = await response.json();
                resolve(response);
            }).catch(error => {
                reject(error);
            });
        });
    };
};

const simpleURIFunction = function (url, httpVerb = "GET") {
    return ( urlParameters = {}, headers = {}) => {
        return new Promise((resolve, reject) => {
            let uri = url;
            for (let uriParmaterName in urlParameters){
                uri = uri.replaceAll("{"+uriParmaterName+"}",urlParameters[uriParmaterName])
            }
            var promiseCall = httpVerb == "POST" || httpVerb == "PUT" || httpVerb == "PATCH" ?
                PostRequest(uri, httpVerb, {}, {}, headers) :
                GetRequest(uri, httpVerb, {}, headers);

            promiseCall.then(async response => {
                response = await response.json();
                resolve(response);
            }).catch(error => {
                reject(error);
            });
        });
    };
};

export { requestFunction, simpleURIFunction };