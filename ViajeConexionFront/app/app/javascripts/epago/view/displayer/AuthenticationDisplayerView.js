import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import EnvironmentHelper from "../../helpers/EnvironmentHelper";
import CloseButtonView from "../button/CloseButtonView";
import AjaxHelper from "../../helpers/AjaxHelper";
import TrackerHelper from "../../helpers/TrackerHelper";

var hasBeenInitialized = false;

export default class AuthenticationDisplayerView {
    constructor(config) {
        try {
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
                this.listeners = config.listeners;
                this.container = config.paymentForm;
                this.transactionId = config.transactionId;
                this.disabledElements = [];
                this.keyboardHandler = null;
            } catch (error) {
                console.error('❌ Error mezclando configuración en AuthenticationDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_DISPLAYER_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                if (this.config.paymentForm) {
                    this.paymentForm = config.paymentForm;
                    this.localeService = this.paymentForm.localeService;
                } else {
                    throw Error('AuthenticationDisplayerView paymentForm is required in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando paymentForm en AuthenticationDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_DISPLAYER_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en constructor de AuthenticationDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AUTH_DISPLAYER_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor', {
                error: error.message || error,
                hasPaymentForm: !!config.paymentForm
            });
            throw error;
        }
    }
    
    /**
     * Deshabilita todos los elementos interactivos del fondo, excluyendo los botones del modal
     */
    disableBackgroundElements() {
        var me = this;
        me.disabledElements = [];
        
        var interactiveSelectors = 'input, button, select, textarea, a[href], [epago-identifier="payment-button"], [epago-identifier="action-button"]';
        var allElements = DOMHelper.query(document, interactiveSelectors);
        
        var modalContainer = me.divAuthEl;
        
        for (var i = 0; i < allElements.length; i++) {
            var element = allElements[i];
            
            if (modalContainer && modalContainer.contains(element)) {
                continue;
            }
            
            if (element.hasAttribute('data-epago-disabled-by-loading')) {
                continue;
            }
            
            // Guardar el estado anterior solo si no está ya deshabilitado
            if (!element.disabled && !element.hasAttribute('data-epago-disabled-by-auth-modal')) {
                me.disabledElements.push({
                    element: element,
                    disabled: element.disabled,
                    tabIndex: element.getAttribute('tabindex'),
                    readOnly: element.readOnly
                });
                
                if (element.tagName === 'A') {
                    // Para enlaces, remover del orden de tabulación
                    if (!element.hasAttribute('tabindex')) {
                        element.setAttribute('tabindex', '-1');
                    }
                } else {
                    element.disabled = true;
                }
                element.setAttribute('data-epago-disabled-by-auth-modal', 'true');
                
                // Remover del orden de tabulación
                if (!element.hasAttribute('tabindex')) {
                    element.setAttribute('tabindex', '-1');
                }
            }
        }
    }
    
    /**
     * Restaura el estado anterior de todos los elementos del fondo
     */
    restoreBackgroundElements() {
        var me = this;
        
        for (var i = 0; i < me.disabledElements.length; i++) {
            var item = me.disabledElements[i];
            var element = item.element;
            
            // Restaurar estado disabled
            if (element.tagName !== 'A') {
                element.disabled = item.disabled;
            }
            element.removeAttribute('data-epago-disabled-by-auth-modal');
            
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
     * Maneja eventos de teclado para prevenir Tab fuera del modal cuando está visible
     */
    handleKeyboardEvent(event) {
        var me = this;
        if (!me.divMainAuthEl || !me.divMainAuthEl.classList.contains('authenticate-mode')) {
            return;
        }
        
        // Si el elemento activo está dentro del modal, permitir Tab
        var activeElement = document.activeElement;
        var modalContainer = me.divAuthEl;
        
        if (modalContainer && modalContainer.contains(activeElement)) {
            // Permitir Tab dentro del modal
            return;
        }
        
        if (event.key === 'Tab') {
            var firstFocusable = modalContainer.querySelector('button, [epago-identifier="payment-close-modal-button"]');
            if (firstFocusable) {
                event.preventDefault();
                event.stopPropagation();
                firstFocusable.focus();
                return false;
            }
        }
        
        // Prevenir Enter en elementos del fondo
        if (event.key === 'Enter' && activeElement && !modalContainer.contains(activeElement)) {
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

    initListener() {
        try {
            var me = this;
            if (!hasBeenInitialized) {
                try {
                    window.addEventListener('message', function (messageEvent) {
                        try {
                            // IZIPAY HANDLER authentication result
                            var data = messageEvent.data;

                            try {
                                var messageData;
                                try {
                                    messageData = JSON.parse(data);
                                    // console.log('messageEvent', JSON.stringify(messageEvent));
                                } catch (error) {
                                    TrackerHelper.trackEventVariable('ERROR', 'AUTH_MESSAGE_PARSE_FAILED', me.transactionId, 'method: initListener', {
                                        error: error.message || error
                                    });
                                    // console.error('No esperado');
                                }

                                if (messageData && messageData.eventName && messageData.eventName === 'LYRA_AUTH_INSTRUCTION_RESULT') {
                                    try {
                                        let url = EnvironmentHelper.getEnv().threedsToolsEndpoint + 'web/step-notification';
                                        let notification = {
                                            authenticationIdentifier: this.authenticationIdentifier,
                                            parameters: {
                                                messageData: data,
                                            }
                                        };
                                        let notificationString = JSON.stringify(notification);

                                        AjaxHelper.request({
                                            url: url,
                                            method: 'POST',
                                            contentType: 'application/json',
                                            body: notificationString,
                                            headers: {'transaction-id' : me.transactionId },
                                            
                                            callback: function (response) {
                                                try {

                                                    // console.log(response);
                                                    if (response.success) {
                                                        try {
                                                            if (!response.result.completedAuthentication) {
                                                                TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_STEP_NOTIFICATION_CONTINUE_AUTH', me.transactionId, 'method: initListener', {
                                                                    hasResult: !!response.result,
                                                                    hasUrl: !!(response.result && response.result.url),
                                                                    hasParameters: !!(response.result && response.result.parameters)
                                                                });

                                                                let elIframe = DOMHelper.querySingleElement(document, DEFAULT_CONFIG.selectors.authenticationIframe);
                                                                let elContainer = DOMHelper.querySingleElement(document, DEFAULT_CONFIG.selectors.container);
                                                                
                                                                try {
                                                                    // elIframe.style = 'width: 500; height: 600;';
                                                                    DOMHelper.removeClass(elContainer, 'standar');
                                                                    DOMHelper.addClass(elContainer, 'bigizi');

                                                                    DOMHelper.removeClass(elIframe, 'standar');
                                                                    DOMHelper.addClass(elIframe, 'bigizi');

                                                                    var form = document.createElement('form');

                                                                    form.method = 'POST';
                                                                    form.action = response.result.url;
                                                                    form.style = 'display: none';
                                                                    form.target = 'payment-authentication-iframe';

                                                                    form.innerHTML += "<input name='creq' value='" + response.result.parameters.creq + "'><br/>";
                                                                    form.innerHTML += "<input name='threeDSSessionData' value='" + response.result.parameters.threeDSSessionData + "'>";

                                                                    elContainer.appendChild(form);
                                                                    form.submit();

                                                                    TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_FORM_SUBMITTED', me.transactionId, 'method: initListener', {
                                                                        hasForm: !!form,
                                                                        formAction: form.action,
                                                                        hasCreq: !!(response.result.parameters && response.result.parameters.creq),
                                                                        hasThreeDSSessionData: !!(response.result.parameters && response.result.parameters.threeDSSessionData)
                                                                    });
                                                                } catch (error) {
                                                                    console.error('❌ Error manipulando DOM en AuthenticationDisplayerView:', error);
                                                                    TrackerHelper.trackEventVariable('ERROR', 'AUTH_DOM_MANIPULATION_FAILED', me.transactionId, 'method: initListener', {
                                                                        error: error.message || error
                                                                    });
                                                                    throw error;
                                                                }
                                                            } else {
                                                                TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_AUTHENTICATION_COMPLETED', me.transactionId, 'method: initListener');
                                                                console.log('Authenticacion completada');
                                                            }
                                                        } catch (error) {
                                                            console.error('❌ Error procesando respuesta exitosa en AuthenticationDisplayerView:', error);
                                                            TrackerHelper.trackEventVariable('ERROR', 'AUTH_SUCCESS_RESPONSE_PROCESSING_FAILED', me.transactionId, 'method: initListener', {
                                                                error: error.message || error
                                                            });
                                                            throw error;
                                                        }

                                                    } else {
                                                        TrackerHelper.trackEventVariable('ERROR', 'AUTH_STEP_NOTIFICATION_ERROR', me.transactionId, 'method: initListener', { 
                                                            response: response, 
                                                            error: 'Response success is false'
                                                        });
                                                        // Controlar en caso de error
                                                        console.error('Callback IZIPay', response);
                                                    }
                                                    // TODO deberia remover el listener
                                                } catch (error) {
                                                    console.error('❌ Error en callback de step-notification en AuthenticationDisplayerView:', error);
                                                    TrackerHelper.trackEventVariable('ERROR', 'AUTH_STEP_NOTIFICATION_CALLBACK_ERROR', me.transactionId, 'method: initListener', { 
                                                        response: response, 
                                                        error: error.message || error
                                                    });
                                                    throw error;
                                                }
                                            }
                                        });
                                        TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_STEP_NOTIFICATION_REQUEST_SENT', me.transactionId, 'method: initListener');
                                    } catch (err) {
                                        console.error('❌ Error enviando step-notification en AuthenticationDisplayerView:', err);
                                        TrackerHelper.trackEventVariable('ERROR', 'AUTH_STEP_NOTIFICATION_REQUEST_FAILED', me.transactionId, 'method: initListener', {
                                            error: err.message || err
                                        });
                                        // error callback call
                                        console.error('Callback IZIPay', err);
                                    } finally {
                                        // always close the iFrame/popin
                                        // me.clearChallenge();
                                        // me.onClose();
                                    }
                                }
                            } catch (err) {
                                console.error('❌ Error procesando mensaje en AuthenticationDisplayerView:', err);
                                TrackerHelper.trackEventVariable('ERROR', 'AUTH_MESSAGE_PROCESSING_FAILED', me.transactionId, 'method: initListener', {
                                    error: err.message || err
                                });
                                // process eventual exceptions during callbacks
                                console.error('Callback IZIPay', err);
                            }
                        } catch (error) {
                            console.error('❌ Error en message listener de AuthenticationDisplayerView:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'AUTH_MESSAGE_LISTENER_ERROR', me.transactionId, 'method: initListener', {
                                error: error.message || error
                            });
                            throw error;
                        }
                    }, false);
                    hasBeenInitialized = true;
                    TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_LISTENER_INITIALIZED', me.transactionId, 'method: initListener');
                } catch (error) {
                    console.error('❌ Error inicializando listener en AuthenticationDisplayerView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AUTH_LISTENER_INIT_FAILED', me.transactionId, 'method: initListener', {
                        error: error.message || error
                    });
                    throw error;
                }
            } else {
                TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_LISTENER_ALREADY_INITIALIZED', me.transactionId, 'method: initListener');
            }
        } catch (error) {
            console.error('❌ Error en initListener de AuthenticationDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AUTH_INIT_LISTENER_FAILED', me.transactionId, 'method: initListener', {
                error: error.message || error
            });
            throw error;
        }
    }

    getEl() {
        return this.divMainAuthEl;
    }
    authenticate(authenticationData) {
        var me = this;
        me.container.authenticationClosed = false;

        this.divMainAuthEl = DOMHelper.querySingleElement(document.body, this.config.selectors.mainContainer);
        if (this.divMainAuthEl) {
            DOMHelper.clearElement(this.divMainAuthEl);
        } else {
            var divMainAuthElData = DOMHelper.createElementFromString('<div epago-identifier="payment-authentication-main-container"></div>');
            this.divMainAuthEl = divMainAuthElData[0];
            DOMHelper.appendNode(document.body, me.divMainAuthEl);
        }

        var divAuthElData = DOMHelper.createElementFromString('<div epago-identifier="payment-authentication-container"><div epago-identifier="payment-close-modal-button">&times;</div></div>');
        this.divAuthEl = divAuthElData[0];
        DOMHelper.appendNode(me.divMainAuthEl, me.divAuthEl);
        this.initListener();
        me.initCloseButton();
        me.createIframe(authenticationData);
        me.disableBackgroundElements();
        me.attachKeyboardHandler();
    }

    initCloseButton() {
        var me = this;
        me.closeButton = new CloseButtonView({
            closableView: me,
            listeners: {
                doClose: function () {
                    me.clearChallenge();
                    me.onClose();

                    console.log('Cerrando autenticacion');
                    const event = new CustomEvent('EPAGO_CLOSE_AUTHENTICATION');
                    //window.dispatchEvent(event);
                    var toPropagate = {
                        type: event.type
                    };
                    if (window.Mobile) {
                        console.log('ANDROID Notificando Mobile', toPropagate);
                        window.Mobile.mobileListener(JSON.stringify(toPropagate));
                    }
                    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.mobileListener) {
                        console.log('iOS Notificando Mobile', toPropagate);
                        window.webkit.messageHandlers.mobileListener.postMessage(JSON.stringify(toPropagate));
                    }                        

                }
            }
        })

    }

    onClose() {
        var me = this;
        me.restoreBackgroundElements();
        me.detachKeyboardHandler();
        var config = me.config,
            listeners = config.listeners ? config.listeners : {},
            doCloseAuthentication = listeners.doCloseAuthentication ? listeners.doCloseAuthentication : ObjectHelper.emptyFunction;
        doCloseAuthentication();
    }

    createIframe(authenticationData) {
        var me = this;
        var params = authenticationData.parameters;
        this.ooid = authenticationData.uniqueIdentifier;
        window.authenticationIdentifier = this.ooid;
        var queryString = Object.keys(params).map(key => encodeURIComponent(key) + '=' + encodeURIComponent(params[key])).join('&');
        var url = EnvironmentHelper.getEnv().threedsToolsEndpoint + 'web/start-authentication?ooid=' + encodeURIComponent(this.ooid) + '&redirect=' + encodeURIComponent(authenticationData.url) + '&' + queryString;
        var iframeEl = document.createElement('iframe');
        iframeEl.setAttribute('src', url);
        iframeEl.setAttribute('id', 'payment-authentication-iframe');
        iframeEl.setAttribute('name', 'payment-authentication-iframe');
        iframeEl.setAttribute('epago-identifier', 'payment-authentication-iframe');

        DOMHelper.addClass(iframeEl, 'standar');
        DOMHelper.addClass(me.divAuthEl, 'standar');
        DOMHelper.appendNode(me.divAuthEl, iframeEl);
    }

    showChallenge() {
        var me = this;
        me.container.authenticationClosed = false;
        DOMHelper.addClass(me.divMainAuthEl, 'authenticate-mode');
        DOMHelper.removeClass(me.divMainAuthEl, 'response-mode');
        DOMHelper.addClass(me.divAuthEl, 'authenticate-mode');
        me.disableBackgroundElements();
        me.attachKeyboardHandler();
    }

    clearChallenge() {
        var me = this;
        me.restoreBackgroundElements();
        me.detachKeyboardHandler();
        me.container.authenticationClosed = true;
        if (me.divMainAuthEl) {
            DOMHelper.clearElement(me.divMainAuthEl);
            DOMHelper.addClass(me.divMainAuthEl, 'response-mode');
        }
    }

}
const DEFAULT_CONFIG = {
    selectors: {
        container: '[epago-identifier=payment-authentication-container]',
        mainContainer: '[epago-identifier=payment-authentication-main-container]',
        authenticationIframe: '[epago-identifier=payment-authentication-iframe]'
    }
}