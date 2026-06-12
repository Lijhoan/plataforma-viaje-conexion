import DOMHelper from "../helpers/DOMHelper";

export default class LoadingMaskSnippet {
    constructor(config) {
        this.container = config.container;
        this.visible = false;
        this.disabledElements = [];
        this.keyboardHandler = null;
    }
    clear(){
        var me=this,
            container=me.container,
            lodingEl=me.lodingEl;
            if(lodingEl){
                container.removeChild(lodingEl);
                me.lodingEl = null;
            }
    }
    
    /**
     * Deshabilita todos los elementos interactivos del formulario
     */
    disableFormElements() {
        var me = this;
        me.disabledElements = [];
        
        // Determinar el contenedor de búsqueda
        var searchContainer = me.container;
        if (me.container === document.body) {
            var paymentWrapper = DOMHelper.querySingleElement(document, '[epago-identifier="payment-wrapper"]');
            if (paymentWrapper) {
                searchContainer = paymentWrapper;
            }
        }
        
        var interactiveSelectors = 'input, button, select, textarea, [epago-identifier="payment-button"], [epago-identifier="action-button"]';
        var elements = DOMHelper.query(searchContainer, interactiveSelectors);
        
        for (var i = 0; i < elements.length; i++) {
            var element = elements[i];
            
            // Guardar el estado anterior solo si no está ya deshabilitado
            if (!element.disabled && !element.hasAttribute('data-epago-disabled-by-loading')) {
                me.disabledElements.push({
                    element: element,
                    disabled: element.disabled,
                    tabIndex: element.getAttribute('tabindex'),
                    readOnly: element.readOnly
                });
                
                // Deshabilitar el elemento
                element.disabled = true;
                element.setAttribute('data-epago-disabled-by-loading', 'true');
                
                // Remover del orden de tabulación
                if (!element.hasAttribute('tabindex')) {
                    element.setAttribute('tabindex', '-1');
                }
            }
        }
    }
    
    /**
     * Restaura el estado anterior de todos los elementos interactivos
     */
    restoreFormElements() {
        var me = this;
        
        for (var i = 0; i < me.disabledElements.length; i++) {
            var item = me.disabledElements[i];
            var element = item.element;
            
            // Restaurar estado disabled
            element.disabled = item.disabled;
            element.removeAttribute('data-epago-disabled-by-loading');
            
            // Restaurar tabindex
            if (item.tabIndex !== null) {
                element.setAttribute('tabindex', item.tabIndex);
            } else {
                element.removeAttribute('tabindex');
            }
        }
        
        me.disabledElements = [];
    }
    
    /**
     * Maneja eventos de teclado para prevenir Tab y Enter cuando el loading mask está visible
     */
    handleKeyboardEvent(event) {
        var me = this;
        if (!me.visible) {
            return;
        }
        
        if (event.key === 'Tab' || event.key === 'Enter' || (event.key === 'Escape' && event.target.tagName !== 'INPUT')) {
            event.preventDefault();
            event.stopPropagation();
            return false;
        }
    }
    
    /**
     * Agrega el manejador de eventos de teclado
     */
    attachKeyboardHandler() {
        var me = this;
        if (!me.keyboardHandler) {
            me.keyboardHandler = function(event) {
                me.handleKeyboardEvent(event);
            };
            document.addEventListener('keydown', me.keyboardHandler, true);
        }
    }
    
    /**
     * Remueve el manejador de eventos de teclado
     */
    detachKeyboardHandler() {
        var me = this;
        if (me.keyboardHandler) {
            document.removeEventListener('keydown', me.keyboardHandler, true);
            me.keyboardHandler = null;
        }
    }
    
    show() {
        var me=this,
            container=me.container;
        this.clear();
        var lodingElData=DOMHelper.createElementFromString('<div epago-identifier="loading"><div class="epago-loading-logos">Estamos procesando tu pago</div><div class="epago-ellipsis"><div></div><div></div><div></div><div></div></div></div>');
        me.lodingEl=lodingElData[0];
        DOMHelper.appendNode(container,me.lodingEl);
        me.visible = true;
        
        // Deshabilitar todos los elementos interactivos
        me.disableFormElements();
        // Agregar manejador de eventos de teclado
        me.attachKeyboardHandler();
    }
    show4App() {
        var me=this,
            container=me.container;
        this.clear();
        // var lodingElData=DOMHelper.createElementFromString('<div epago-identifier="loading"><div class="epago-ellipsis"><div></div><div></div><div></div><div></div></div></div>');
        var lodingElData=DOMHelper.createElementFromString('<div epago-identifier="loading"><div class="epago-loading-logos">Estamos procesando tu pago</div><div class="epago-ellipsis"><div></div><div></div><div></div><div></div></div></div>');
        me.lodingEl=lodingElData[0];
        DOMHelper.appendNode(container,me.lodingEl);
        me.visible = true;
        me.disableFormElements();
        me.attachKeyboardHandler();
    }
    showDark() {
        this.show();
        var myself = DOMHelper.querySingleElement(this.container, '[epago-identifier=loading]');
        DOMHelper.addClass(myself, 'loading-dark');
    }

    hide() {
        var me=this,
            container=me.container;
        me.restoreFormElements();
        me.detachKeyboardHandler();
        
        if (me.lodingEl) {
            me.lodingEl.style.display = 'none';
        }
        
        me.clear();
        me.visible = false;
    }
}