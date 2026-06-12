export default class DOMHelper{
    static query(sourcerElement,selector){
        var elementList = sourcerElement.querySelectorAll(selector);
        return elementList;
    }
    static querySingleElement(sourcerElement, selector){
        var elementList=DOMHelper.query(sourcerElement,selector);
        var elementResult=null;
        if(elementList&&elementList.length>0){
            elementResult=elementList[0];
        }
        return elementResult;
    }
    static clearElement(element){
        while (element.firstChild){
			element.removeChild(element.firstChild);
		}
    }
    static createElementFromString(html){
        var template = document.createElement('template');
        template.innerHTML = html;
        var childNodes=template.content.childNodes;
        return childNodes;
    }
    static appendNodes(element, nodes){
        for(var i=0;i<nodes.length;i++){
            DOMHelper.appendNode(element,nodes[i]);
        }
    }
    static appendNode(element, node){
        if (!element) {
            return;
        }
        if (node === null || node === undefined) {
            element.appendChild(document.createTextNode(''));
            return;
        }
        if (typeof node === 'string' || node instanceof String) {
            element.appendChild(document.createTextNode(node));
            return;
        }
        if (typeof Node !== 'undefined' && node instanceof Node) {
            element.appendChild(node);
            return;
        }
        element.appendChild(document.createTextNode(String(node)));
    }

    static parseMessages(htmlString, localeService){
        var newHTMLString=htmlString;
        if(localeService&&localeService.getMessage){
            newHTMLString = htmlString.replace(/\{\{(.*)\}\}/gm, function replacer(str, p1, p2, offset, s){
                return localeService.getMessage(p1);
            });
        }
        return newHTMLString;
    }
    static addClass(element, className){
        if(element && className && className.trim() && !element.classList.contains(className)){
            element.classList.add(className);
        }
    }
    static removeClass(element, className){
        if(element && className && className.trim() && element.classList.contains(className)){
            element.classList.remove(className);
        }
    }
    static setAttribute(element, attribute, value){
        element.setAttribute(attribute, value);
    }
    static getAttribute(element, attribute){
        if (element&&element.hasAttribute(attribute)) {
            return element.getAttribute(attribute);
        }
        return null;
    }
    static removeAttribute(element, attribute){
        if (element&&element.hasAttribute(attribute)) {
            element.removeAttribute(attribute);
        }
    }
    static appendChild(element, node){
        element.appendChild(node);
    }
}