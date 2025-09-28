const appendIs = (htmlText) => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlText, 'text/html'); // detached document

        const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_ELEMENT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            if (!node.tagName)
                continue;

            const exAttrs = Array.from(node.attributes).filter(a => a.name.startsWith('ex-'));
            if (exAttrs.length){
                node.setAttribute("is", `ex-${node.tagName.toLowerCase()}`);
            }
        }
        return doc.body.outerHTML;
    }

export { appendIs }