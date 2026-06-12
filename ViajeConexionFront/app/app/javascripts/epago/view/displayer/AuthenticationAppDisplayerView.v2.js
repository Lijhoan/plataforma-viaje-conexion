import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import EnvironmentHelper from "../../helpers/EnvironmentHelper";
import CloseButtonView from "../button/CloseButtonView";
import AjaxHelper from "../../helpers/AjaxHelper";
import CancelButtonView from "../button/CancelButtonView";


var hasBeenInitialized = false;

export default class AuthenticationAppDisplayerView {


    constructor(config) {
        try {
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
                this.listeners = config.listeners;
                this.container = config.paymentForm;
                this.authenticationData = {};
                this.transaction = config?.transaction;
                this.transactionId = config.transactionId;
            } catch (error) {
                console.error('❌ Error mezclando configuración en AuthenticationAppDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_DISPLAYER_V2_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor');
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
                console.error('❌ Error asignando paymentForm en AuthenticationAppDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_DISPLAYER_V2_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en constructor de AuthenticationAppDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_DISPLAYER_V2_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor', {
                error: error.message || error,
                hasPaymentForm: !!config.paymentForm
            });
            throw error;
        }
    }

    getEl() {
        try {
            return this.divMainAuthEl;
        } catch (error) {
            console.error('❌ Error en getEl de AuthenticationAppDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_GET_EL_FAILED', this.authenticationData.transactionId, 'method: getEl', {
                error: error.message || error,
                hasDivMainAuthEl: !!this.divMainAuthEl
            });
            throw error;
        }
    }
    authenticate(authenticationData) {
        try {
            var me = this;

            try {
                me.container.authenticationClosed = false;
                me.authenticationData = authenticationData;
            } catch (error) {
                console.error('❌ Error configurando datos de autenticación en AuthenticationAppDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_AUTHENTICATION_DATA_SET_FAILED', me.authenticationData.transactionId, 'method: authenticate', {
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
                    // var divMainAuthElData = DOMHelper.createElementFromString('<div epago-container="form-agoraweb-wait"></div>');
                    this.divMainAuthEl = divMainAuthElData[0];
                    DOMHelper.appendNode(document.body, me.divMainAuthEl);
                }
            } catch (error) {
                console.error('❌ Error configurando contenedor principal en AuthenticationAppDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_MAIN_CONTAINER_SETUP_FAILED', me.authenticationData.transactionId, 'method: authenticate', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                // var divAuthElData = DOMHelper.createElementFromString('<div epago-identifier="payment-authentication-container"><div epago-identifier="payment-close-modal-button">&times;</div><div epago-identifier="payment-cancel-modal-button">Cancelar compra</div></div>');
                var divAuthElData = DOMHelper.createElementFromString('<div epago-identifier="payment-authentication-container"><div epago-identifier="payment-close-modal-button"></div><div epago-identifier="payment-cancel-modal-button">Cancelar compra</div></div>');
                
                this.divAuthEl = divAuthElData[0];
                DOMHelper.appendNode(me.divMainAuthEl, me.divAuthEl);
                var closeButtonEl = DOMHelper.querySingleElement(this.divAuthEl, '[epago-identifier="payment-close-modal-button"]');
                if (closeButtonEl) {
                    closeButtonEl.style.display = 'none';
                    closeButtonEl.style.pointerEvents = 'none';
                }
            } catch (error) {
                console.error('❌ Error creando contenedor de autenticación en AuthenticationAppDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_AUTH_CONTAINER_CREATION_FAILED', me.authenticationData.transactionId, 'method: authenticate', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                // this.initListener();
                me.initCancelButton();
                me.createDiv(authenticationData.phone);
            } catch (error) {
                console.error('❌ Error inicializando botones y div en AuthenticationAppDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_BUTTONS_AND_DIV_INIT_FAILED', me.authenticationData.transactionId, 'method: authenticate', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                me.container.authenticationClosed = false;
                DOMHelper.addClass(me.divMainAuthEl, 'authenticate-mode');
                DOMHelper.removeClass(me.divMainAuthEl, 'response-mode');
                // DOMHelper.addClass(me.divAuthEl, 'authenticate-mode');
            } catch (error) {
                console.error('❌ Error configurando modo y mostrando autenticación en AuthenticationAppDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_MODE_SET_AND_SHOW_FAILED', me.authenticationData.transactionId, 'method: authenticate', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en authenticate de AuthenticationAppDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_AUTHENTICATE_FAILED', this.authenticationData.transactionId, 'method: authenticate', {
                error: error.message || error,
                hasAuthenticationData: !!authenticationData
            });
            throw error;
        }
    }

    initCloseButton() {
        try {
            var me = this;
            
            me.closeButton = new CloseButtonView({
                closableView: me,
                listeners: {
                    doClose: function () {
                        try {
                            me.clearChallenge();
                            me.onClose();

                            // console.log('Cerrando autenticacion');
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
                        } catch (error) {
                            console.error('❌ Error en doClose de initCloseButton en AuthenticationAppDisplayerView.v2:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_INIT_CLOSE_BUTTON_DO_CLOSE_FAILED', me.authenticationData.transactionId, 'method: initCloseButton', {
                                error: error.message || error
                            });
                        }
                    }
                }
            });
            
            TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_APP_V2_INIT_CLOSE_BUTTON_COMPLETED', me.authenticationData.transactionId, 'method: initCloseButton', {
                hasCloseButton: !!me.closeButton
            });
        } catch (error) {
            console.error('❌ Error en initCloseButton de AuthenticationAppDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_INIT_CLOSE_BUTTON_FAILED', this.authenticationData.transactionId, 'method: initCloseButton', {
                error: error.message || error
            });
            throw error;
        }
    }
    initCancelButton() {
        try {
            var me = this;
            
            me.closeButton = new CancelButtonView({
                closableView: me,
                listeners: {
                    doClose: function () {
                        try {
                            me.clearChallenge();
                            me.onClose();

                            // console.log('Cancelando autenticacion');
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
                        } catch (error) {
                            console.error('❌ Error en doClose de initCancelButton en AuthenticationAppDisplayerView.v2:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_INIT_CANCEL_BUTTON_DO_CLOSE_FAILED', me.authenticationData.transactionId, 'method: initCancelButton', {
                                error: error.message || error
                            });
                        }
                    }
                },
                transactionId: me.transactionId,
                paymentToken: me.authenticationData.transactionId
            });
            
            TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_APP_V2_INIT_CANCEL_BUTTON_COMPLETED', me.authenticationData.transactionId, 'method: initCancelButton', {
                hasCloseButton: !!me.closeButton
            });
        } catch (error) {
            console.error('❌ Error en initCancelButton de AuthenticationAppDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_INIT_CANCEL_BUTTON_FAILED', this.authenticationData.transactionId, 'method: initCancelButton', {
                error: error.message || error
            });
            throw error;
        }
    }

    onClose() {
        try {
            var me = this,
                config = me.config,
                listeners = config.listeners ? config.listeners : {},
                doCloseAuthentication = listeners.doCloseAuthentication ? listeners.doCloseAuthentication : ObjectHelper.emptyFunction;
            
            TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_APP_V2_ON_CLOSE_STARTED', me.authenticationData.transactionId, 'method: onClose', {
                hasListeners: !!listeners,
                hasDoCloseAuthentication: !!doCloseAuthentication
            });
            
            doCloseAuthentication();
            
            TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_APP_V2_ON_CLOSE_COMPLETED', me.authenticationData.transactionId, 'method: onClose');
        } catch (error) {
            console.error('❌ Error en onClose de AuthenticationAppDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_ON_CLOSE_FAILED', this.authenticationData.transactionId, 'method: onClose', {
                error: error.message || error
            });
            throw error;
        }
    }

    createDiv(phone) {
        try {
            var me = this;
            TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_APP_V2_CREATE_DIV_STARTED', me.authenticationData.transactionId, 'method: createDiv', {
                hasPhone: !!phone,
                hasDivAuthEl: !!me.divAuthEl
            });
            
            // var divMessageElData = DOMHelper.createElementFromString(`<div epago-identifier="payment-authentication-message">¡Tu solicitud ha sido enviada al ${phone}!<br>Confirma la compra desde tu APP Agora</div>`);
            // var divMessageElData = DOMHelper.createElementFromString(`<div epago-container="form-agoraweb-wait"><div epago-container="wrapper-agoraweb-wait"><div epago-container="header-agoraweb-wait"><div epago-container="image-wrapper-agoraweb-wait"><div epago-container="image-agoraweb-wait"></div></div></div><div epago-container="title-agoraweb-wait"><div epago-container="title-wrapper-agoraweb-wait"><div epago-container="title-bold-agoraweb-wait">Esperando confirmación del pago...</div><div epago-container="title-regular-agoraweb-wait">¡Tu solicitud ha sido enviada al <b>${phone}</b>!<br>Confirma la combra en solo 3 pasos en tu App Agora:</div></div></div><div epago-container="body-agoraweb-wait"><div epago-container="body-wrapper-agoraweb-wait"><div epago-container="step-wrapper-agoraweb-wait"><div epago-container="step-logo-wrapper-agoraweb-wait"><div epago-container="step-image-agoraweb-wait" class="bell-image"></div></div><div epago-container="step-text-wrapper-agoraweb-wait"><div epago-container="step-text-bold-agoraweb-wait">Paso 1:</div><div epago-container="step-text-regular-agoraweb-wait">Ingresa a la App Agora y busca en las notificaciones de actividad el pago pendiente.</div></div></div><div epago-container="separator-agoraweb-wait"></div><div epago-container="step-wrapper-agoraweb-wait"><div epago-container="step-logo-wrapper-agoraweb-wait"><div epago-container="step-image-agoraweb-wait" class="currency-image"></div></div><div epago-container="step-text-wrapper-agoraweb-wait"><div epago-container="step-text-bold-agoraweb-wait">Paso 2:</div><div epago-container="step-text-regular-agoraweb-wait">Verifica el monto, selecciona pagar e ingresa tu clave de 6 dígitos para continuar.</div></div></div><div epago-container="separator-agoraweb-wait"></div><div epago-container="step-wrapper-agoraweb-wait"><div epago-container="step-logo-wrapper-agoraweb-wait"><div epago-container="step-image-agoraweb-wait" class="check-image"></div></div><div epago-container="step-text-wrapper-agoraweb-wait"><div epago-container="step-text-bold-agoraweb-wait">Paso 3:</div><div epago-container="step-text-regular-agoraweb-wait">Se verificará el pago y en unos segundos confirmaremos tu compra.</div></div></div></div></div><div epago-container="footer-agoraweb-wait"><div epago-container="footer-wrapper-agoraweb-wait"><div epago-container="button-cancel-agoraweb-wait">Cancelar compra</div></div></div></div></div>`);
            var divMessageElData = DOMHelper.createElementFromString(`<div epago-container="form-agoraweb-wait"><div epago-container="wrapper-agoraweb-wait"><div epago-container="section-agoraweb-wait"><div epago-container="image-wrapper-agoraweb-wait"><div epago-container="image-agoraweb-wait"></div></div></div><div epago-container="section-agoraweb-wait"><div epago-container="title-wrapper-agoraweb-wait"><div epago-container="title-bold-agoraweb-wait">Esperando confirmación del pago...</div><div epago-container="title-regular-agoraweb-wait">¡Tu solicitud ha sido enviada al <b>${phone}</b>!<br>Confirma la compra en solo 3 pasos en tu app Sip :</div></div></div><div epago-container="section-agoraweb-wait"><div epago-container="body-wrapper-agoraweb-wait"><div epago-container="step-wrapper-agoraweb-wait"><div epago-container="step-logo-wrapper-agoraweb-wait"><div epago-container="step-image-agoraweb-wait" class="bell-image"></div></div><div epago-container="step-text-wrapper-agoraweb-wait"><div epago-container="step-text-bold-agoraweb-wait">Paso 1:</div><div epago-container="step-text-regular-agoraweb-wait">Ingresa a la app Sip  y busca en las notificaciones de actividad el pago pendiente.</div></div></div><div epago-container="separator-agoraweb-wait"></div><div epago-container="step-wrapper-agoraweb-wait"><div epago-container="step-logo-wrapper-agoraweb-wait"><div epago-container="step-image-agoraweb-wait" class="currency-image"></div></div><div epago-container="step-text-wrapper-agoraweb-wait"><div epago-container="step-text-bold-agoraweb-wait">Paso 2:</div><div epago-container="step-text-regular-agoraweb-wait">Verifica el monto, selecciona pagar e ingresa tu clave de 6 dígitos para continuar.</div></div></div><div epago-container="separator-agoraweb-wait"></div><div epago-container="step-wrapper-agoraweb-wait"><div epago-container="step-logo-wrapper-agoraweb-wait"><div epago-container="step-image-agoraweb-wait" class="check-image"></div></div><div epago-container="step-text-wrapper-agoraweb-wait"><div epago-container="step-text-bold-agoraweb-wait">Paso 3:</div><div epago-container="step-text-regular-agoraweb-wait">Se verificará el pago y en unos segundos confirmaremos tu compra.</div></div></div></div></div></div></div>`);
            var divMessageEl = divMessageElData[0];
            DOMHelper.addClass(me.divAuthEl, 'appstandar');
            DOMHelper.appendNode(me.divAuthEl, divMessageEl);
            
            TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_APP_V2_CREATE_DIV_COMPLETED', me.authenticationData.transactionId, 'method: createDiv', {
                hasDivMessageEl: !!divMessageEl
            });
        } catch (error) {
            console.error('❌ Error en createDiv de AuthenticationAppDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_CREATE_DIV_FAILED', this.authenticationData.transactionId, 'method: createDiv', {
                error: error.message || error,
                hasPhone: !!phone,
                hasDivAuthEl: !!this.divAuthEl
            });
            throw error;
        }
    }

    showChallenge() {
        try {
            var me = this;
            TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_APP_V2_SHOW_CHALLENGE_STARTED', me.authenticationData.transactionId, 'method: showChallenge', {
                hasContainer: !!me.container,
                hasDivMainAuthEl: !!me.divMainAuthEl
            });
            
            me.container.authenticationClosed = false;
            DOMHelper.addClass(me.divMainAuthEl, 'authenticate-mode');
            DOMHelper.removeClass(me.divMainAuthEl, 'response-mode');
            // DOMHelper.addClass(me.divAuthEl, 'authenticate-mode');
            
            TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_APP_V2_SHOW_CHALLENGE_COMPLETED', me.authenticationData.transactionId, 'method: showChallenge', {
                authenticationClosed: me.container.authenticationClosed
            });
        } catch (error) {
            console.error('❌ Error en showChallenge de AuthenticationAppDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_SHOW_CHALLENGE_FAILED', this.authenticationData.transactionId, 'method: showChallenge', {
                error: error.message || error,
                hasContainer: !!this.container,
                hasDivMainAuthEl: !!this.divMainAuthEl
            });
            throw error;
        }
    }

    clearChallenge() {
        try {
            var me = this;
            TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_APP_V2_CLEAR_CHALLENGE_STARTED', me.authenticationData.transactionId, 'method: clearChallenge', {
                hasContainer: !!me.container,
                hasDivMainAuthEl: !!me.divMainAuthEl
            });
            
            me.container.authenticationClosed = true;
            if (me.divMainAuthEl) {
                DOMHelper.clearElement(me.divMainAuthEl);
                DOMHelper.addClass(me.divMainAuthEl, 'response-mode');
            }
            
            TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_APP_V2_CLEAR_CHALLENGE_COMPLETED', me.authenticationData.transactionId, 'method: clearChallenge', {
                authenticationClosed: me.container.authenticationClosed
            });
        } catch (error) {
            console.error('❌ Error en clearChallenge de AuthenticationAppDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AUTH_APP_V2_CLEAR_CHALLENGE_FAILED', this.authenticationData.transactionId, 'method: clearChallenge', {
                error: error.message || error,
                hasContainer: !!this.container,
                hasDivMainAuthEl: !!this.divMainAuthEl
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
}