import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import CloseButtonView from "../button/CloseButtonView";
import CancelButtonView from "../button/CancelButtonView";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class AuthenticationAppDisplayerView {
    constructor(config) {
        try {
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
                this.listeners = config.listeners;
                this.container = config.paymentForm;
                this.authenticationData = {};
                this.disabledElements = [];
                this.keyboardHandler = null;
                this.transactionId = config.transactionId;
            } catch (error) {
                console.error('❌ Error mezclando configuración en AuthenticationAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_DISPLAYER_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }
            try {
                if (this.config.paymentForm) {
                    this.paymentForm = config.paymentForm;
                    this.localeService = this.paymentForm.localeService;
                } else {
                    throw Error('AuthenticationAppDisplayerView paymentForm is required in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando paymentForm en AuthenticationAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_DISPLAYER_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                this.handleBeforeUnload = this.handleBeforeUnload.bind(this);
                this.handlePageHide = this.handlePageHide.bind(this);
            } catch (error) {
                console.error('❌ Error vinculando event handlers en AuthenticationAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_DISPLAYER_EVENT_HANDLERS_BIND_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

        } catch (error) {
            console.error('❌ Error en constructor de AuthenticationAppDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_DISPLAYER_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor', {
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
        
        // Buscar todos los elementos interactivos en el documento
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
            return;
        }
        
        if (event.key === 'Tab') {
            // Enfocar el primer elemento interactivo del modal
            var firstFocusable = modalContainer.querySelector('button, [epago-identifier="payment-close-modal-button"], [epago-identifier="payment-cancel-modal-button"]');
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

    getEl() {
        return this.divMainAuthEl;
    }

    authenticate(authenticationData) {
        try {
            var me = this;
            try {
                me.container.authenticationClosed = false;
                me.authenticationData = authenticationData;
            } catch (error) {
                console.error('❌ Error configurando datos de autenticación en AuthenticationAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_AUTHENTICATION_DATA_SET_FAILED', me.authenticationData.transactionId, 'method: authenticate', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                this.divMainAuthEl = DOMHelper.querySingleElement(document.body, this.config.selectors.mainContainer);
                if (this.divMainAuthEl) {
                    DOMHelper.clearElement(this.divMainAuthEl);
                } else {
                    var divMainAuthElData = DOMHelper.createElementFromString('<div epago-identifier="payment-authentication-main-container"></div>');
                    this.divMainAuthEl = divMainAuthElData[0];
                    DOMHelper.appendNode(document.body, me.divMainAuthEl);
                }
            } catch (error) {
                console.error('❌ Error configurando contenedor principal en AuthenticationAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_MAIN_CONTAINER_SETUP_FAILED', me.authenticationData.transactionId, 'method: authenticate', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                var divAuthElData = DOMHelper.createElementFromString('<div epago-identifier="payment-authentication-container"><div epago-identifier="payment-close-modal-button"></div><div epago-identifier="payment-cancel-modal-button">Cancelar compra</div></div>');
                this.divAuthEl = divAuthElData[0];
                DOMHelper.appendNode(me.divMainAuthEl, me.divAuthEl);
                var closeButtonEl = DOMHelper.querySingleElement(this.divAuthEl, '[epago-identifier="payment-close-modal-button"]');
                if (closeButtonEl) {
                    closeButtonEl.style.display = 'none';
                    closeButtonEl.style.pointerEvents = 'none';
                }
            } catch (error) {
                console.error('❌ Error creando contenedor de autenticación en AuthenticationAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_AUTH_CONTAINER_CREATION_FAILED', me.authenticationData.transactionId, 'method: authenticate', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                me.initCancelButton();
                me.createDiv(authenticationData.phone);
            } catch (error) {
                console.error('❌ Error inicializando botones y div en AuthenticationAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_BUTTONS_AND_DIV_INIT_FAILED', me.authenticationData.transactionId, 'method: authenticate', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                me.container.authenticationClosed = false;
                DOMHelper.addClass(me.divMainAuthEl, 'authenticate-mode');
                DOMHelper.removeClass(me.divMainAuthEl, 'response-mode');
                TrackerHelper.trackEvent('AUTHENTICATION_SHOWED');
                me.disableBackgroundElements();
                me.attachKeyboardHandler();
            } catch (error) {
                console.error('❌ Error configurando modo y mostrando autenticación en AuthenticationAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_MODE_SET_AND_SHOW_FAILED', me.authenticationData.transactionId, 'method: authenticate', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                // Agregar el evento beforeunload para advertir al usuario
                window.addEventListener('beforeunload', this.handleBeforeUnload);

                // Agregar un evento adicional para advertir en móviles
                window.addEventListener('pagehide', this.handlePageHide);
            } catch (error) {
                console.error('❌ Error agregando event listeners en AuthenticationAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_EVENT_LISTENERS_ADD_FAILED', me.authenticationData.transactionId, 'method: authenticate', {
                    error: error.message || error
                });
                throw error;
            }

            TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_APP_AUTHENTICATE_COMPLETED', me.authenticationData.transactionId, 'method: authenticate', {
                hasPhone: !!authenticationData.phone,
                authenticationClosed: me.container.authenticationClosed
            });
        } catch (error) {
            console.error('❌ Error en authenticate de AuthenticationAppDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_AUTHENTICATE_FAILED', this.authenticationData.transactionId, 'method: authenticate', {
                error: error.message || error,
                hasAuthenticationData: !!authenticationData
            });
            throw error;
        }
    }

    handleBeforeUnload(event) {
        TrackerHelper.trackEvent('ATTEMPT_BROWSER_REFRESH');
        // Mostrar un mensaje de advertencia al usuario
        const message = 'Se está generando un pago. Si actualiza la página, el proceso podría interrumpirse.';
        event.returnValue = message; // Estándar para la mayoría de los navegadores
        return message; // Para algunos navegadores antiguos
    }

    handlePageHide(event) {
        // Mostrar un modal de advertencia en móviles
        if (!this.container.authenticationClosed) {
            alert('Se está generando un pago. Si sales de la página, el proceso podría interrumpirse.');
        }
    }

    initCloseButton() {
        var me = this;
        me.closeButton = new CloseButtonView({
            closableView: me,
            listeners: {
                doClose: function () {
                    me.clearChallenge();
                    me.onClose();

                    const event = new CustomEvent('EPAGO_CLOSE_AUTHENTICATION');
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
        });
    }

    initCancelButton() {
        var me = this;
        me.closeButton = new CancelButtonView({
            closableView: me,
            listeners: {
                doClose: function () {
                    me.clearChallenge();
                    me.onClose();

                    const event = new CustomEvent('EPAGO_CLOSE_AUTHENTICATION');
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
            },
            transactionId: me.authenticationData.transactionId,
            paymentToken: me.authenticationData.transactionId
        });
    }

    onClose() {
        var me = this;
        // Agregar una bandera para evitar múltiples ejecuciones
        if (me._isClosed) {
            return;
        }
        me._isClosed = true;

        me.restoreBackgroundElements();
        me.detachKeyboardHandler();
        var config = me.config,
            listeners = config.listeners ? config.listeners : {},
            doCloseAuthentication = listeners.doCloseAuthentication ? listeners.doCloseAuthentication : ObjectHelper.emptyFunction;
        doCloseAuthentication();

        // Remover el evento beforeunload cuando se cierra la autenticación
        window.removeEventListener('beforeunload', this.handleBeforeUnload);
        window.removeEventListener('pagehide', this.handlePageHide);
    }

    createDiv(phone) {
        var me = this;
        var divMessageElData = DOMHelper.createElementFromString(`<div epago-container="form-agoraweb-wait"><div epago-container="wrapper-agoraweb-wait"><div epago-container="header-agoraweb-wait"><div epago-container="image-wrapper-agoraweb-wait"><div epago-container="image-agoraweb-wait"></div></div></div><div epago-container="title-agoraweb-wait"><div epago-container="title-wrapper-agoraweb-wait"><div epago-container="title-bold-agoraweb-wait">Esperando confirmación del pago...</div><div epago-container="title-regular-agoraweb-wait">¡Tu solicitud ha sido enviada al <b>${phone}</b>!<br>Confirma la compra en solo 3 pasos en tu <code>app Sip</code> :</div></div></div><div epago-container="body-agoraweb-wait"><div epago-container="body-wrapper-agoraweb-wait"><div epago-container="step-wrapper-agoraweb-wait"><div epago-container="step-logo-wrapper-agoraweb-wait"><div epago-container="step-image-agoraweb-wait" class="bell-image"></div></div><div epago-container="step-text-wrapper-agoraweb-wait"><div epago-container="step-text-bold-agoraweb-wait">Paso 1:</div><div epago-container="step-text-regular-agoraweb-wait">Ingresa a la <code>app Sip</code>  y busca en las notificaciones de actividad el pago pendiente.</div></div></div><div epago-container="separator-agoraweb-wait"></div><div epago-container="step-wrapper-agoraweb-wait"><div epago-container="step-logo-wrapper-agoraweb-wait"><div epago-container="step-image-agoraweb-wait" class="currency-image"></div></div><div epago-container="step-text-wrapper-agoraweb-wait"><div epago-container="step-text-bold-agoraweb-wait">Paso 2:</div><div epago-container="step-text-regular-agoraweb-wait">Verifica el monto, selecciona pagar e ingresa tu clave de 6 dígitos para continuar.</div></div></div><div epago-container="separator-agoraweb-wait"></div><div epago-container="step-wrapper-agoraweb-wait"><div epago-container="step-logo-wrapper-agoraweb-wait"><div epago-container="step-image-agoraweb-wait" class="check-image"></div></div><div epago-container="step-text-wrapper-agoraweb-wait"><div epago-container="step-text-bold-agoraweb-wait">Paso 3:</div><div epago-container="step-text-regular-agoraweb-wait">Se verificará el pago y en unos segundos confirmaremos tu compra.</div></div></div></div></div></div></div>`);
        var divMessageEl = divMessageElData[0];
        DOMHelper.addClass(me.divAuthEl, 'appstandar');
        DOMHelper.appendNode(me.divAuthEl, divMessageEl);
    }

    showChallenge() {
        var me = this;
        me.container.authenticationClosed = false;
        DOMHelper.addClass(me.divMainAuthEl, 'authenticate-mode');
        DOMHelper.removeClass(me.divMainAuthEl, 'response-mode');
        me.disableBackgroundElements();
        me.attachKeyboardHandler();
    }

    clearChallenge() {
        try {
            var me = this;
            me.restoreBackgroundElements();
            me.detachKeyboardHandler();
            try {
                me.container.authenticationClosed = true;
            } catch (error) {
                console.error('❌ Error configurando authenticationClosed en clearChallenge de AuthenticationAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_AUTHENTICATION_CLOSED_SET_FAILED', me.authenticationData.transactionId, 'method: clearChallenge', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                if (me.divMainAuthEl) {
                    DOMHelper.clearElement(me.divMainAuthEl);
                    DOMHelper.addClass(me.divMainAuthEl, 'response-mode');
                    TrackerHelper.trackEvent('AUTHENTICATION_CLOSED');
                }
            } catch (error) {
                console.error('❌ Error limpiando elemento principal en clearChallenge de AuthenticationAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_MAIN_ELEMENT_CLEAR_FAILED', me.authenticationData.transactionId, 'method: clearChallenge', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                // Remover el evento beforeunload cuando se limpia el desafío
                window.removeEventListener('beforeunload', this.handleBeforeUnload);
                window.removeEventListener('pagehide', this.handlePageHide);
            } catch (error) {
                console.error('❌ Error removiendo event listeners en clearChallenge de AuthenticationAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_EVENT_LISTENERS_REMOVE_FAILED', me.authenticationData.transactionId, 'method: clearChallenge', {
                    error: error.message || error
                });
                throw error;
            }

            TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_APP_CLEAR_CHALLENGE_COMPLETED', me.authenticationData.transactionId, 'method: clearChallenge', {
                authenticationClosed: me.container.authenticationClosed,
                hasMainElement: !!me.divMainAuthEl
            });
        } catch (error) {
            console.error('❌ Error en clearChallenge de AuthenticationAppDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_CLEAR_CHALLENGE_FAILED', this.authenticationData.transactionId, 'method: clearChallenge', {
                error: error.message || error
            });
            throw error;
        }
    }
}

const DEFAULT_CONFIG = {
    selectors: {
        container: '[epago-identifier=payment-authentication-container]',
        mainContainer: '[epago-identifier=payment-authentication-main-container]',
        authenticationIframe: '[epago-identifier=payment-authentication-iframe]'
    }
};