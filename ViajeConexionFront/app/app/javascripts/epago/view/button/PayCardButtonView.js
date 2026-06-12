import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import EnvironmentHelper from "../../helpers/EnvironmentHelper";
import AjaxHelper from "../../helpers/AjaxHelper";
import TrackerHelper from "../../helpers/TrackerHelper";
import UtilHelper from '../../helpers/UtilHelper';

export default class PayCardButtonView extends ElementBaseBehavior {
    constructor(config) {
        try {
            super();
            this.processorFeatures = config.processorFeatures;
            
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CONFIG_MIX_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }
            
            if (this.config.paymentForm) {
                this.paymentForm = this.config.paymentForm;
            } else {
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_FORM_MISSING', config.transactionId, 'method: constructor');
                throw Error('PayButtonView constructor requires a paymentForm in config parameter');
            }
            
            if (config.maxWaitTimer) {
                this.maxWaitTimer = config.maxWaitTimer;
            }
            
            this.mode = config.mode;
            this.transactionId = config.transactionId;
            this.coreVersion = config.coreVersion;
            this.threedsVersion = config.threedsVersion;
            this.visualConfig = config.visualConfig;
            this.identifierOrder = config.identifierOrder;
            this.hashingPaymentApp = config.hashingPaymentApp;
            this.disabledElementsForChallenge = [];
            this.disabledSelectsForChallenge = [];
            this.challengeKeyboardHandler = null;
            this.challengeClickHandler = null;
            this.isChallengeBlocked = false;
            if (this.mode == 'STANDAR') {
                try {
                    this.initButton();
                    this.bindEvents(this.button);
                } catch (error) {
                    console.error('❌ Error inicializando botón:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_CARD_BUTTON_INIT_FAILED', this.transactionId, 'method: constructor');
                    throw error;
                }
            }
        } catch (error) {
            console.error('❌ Error crítico en constructor PayCardButtonView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_CARD_BUTTON_VIEW_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor');
            throw error;
        }
    }
    initButton() {
        var me = this,
            element = DOMHelper.querySingleElement(
                this.paymentForm.getEl(),
                this.config.selectors.button
            );
        if (element) {
            this.button = element;
            this.button.setAttribute('id', 'boton-confirmar' + (this.identifierOrder ? '-' + this.identifierOrder : ''));
        } else {
            throw Error('PayButtonView button is not present');
        }
    }
    enableButton(enable) {
        DOMHelper.removeClass(this.button, 'disable')
        if (!enable) {
            DOMHelper.addClass(this.button, 'disable')
        }
    }
    onClick(element) {
        try {
            TrackerHelper.trackEventVariable('SUCCESS', 'CLICK_ON_PAY', this.transactionId, 'method: onClick', { type: 'CARD' });
            super.onClick(element);
            this._executePayLogic();
        } catch (error) {
            console.error('❌ Error crítico en onClick:', error);
            TrackerHelper.trackEventVariable('ERROR', 'ON_CLICK_FAILED', this.transactionId, 'method: onClick PayCardButtonView');
            throw error;
        }
    }

    triggerPay() {
        try {
            this._executePayLogic();
            TrackerHelper.trackEventVariable('SUCCESS', 'TRIGGER_PAY_EXECUTED_V1', this.transactionId, 'method: triggerPay PayCardButtonView');
        } catch (error) {
            console.error('❌ Error en triggerPay:', error);
            TrackerHelper.trackEventVariable('ERROR', 'TRIGGER_PAY_FAILED', this.transactionId, 'method: triggerPay PayCardButtonView');
            throw error;
        }
    }

    _executePayLogic() {
        var me = this,
            paymentForm = me.paymentForm,
            loadingMask = paymentForm.loadingMask,
            loadingMaskFull = paymentForm.loadingMaskFull;

        try {
            if (!paymentForm.isValidGlobal) {
                paymentForm.snackbarDisplayer.setMessage();
            }
        } catch (error) {
            console.error('❌ Error mostrando mensaje de validación global:', error);
            TrackerHelper.trackEventVariable('ERROR', 'GLOBAL_VALIDATION_MESSAGE_FAILED', this.transactionId, 'method: _executePayLogic');
            throw error;
        }

        try {
            var isValid = (paymentForm.paymentCardDisplayer.isNewCard ? paymentForm.validate() : paymentForm.validateSavedCard()) && paymentForm.isValidGlobal;
            TrackerHelper.trackEventVariable('SUCCESS', 'VALIDATION_COMPLETED', this.transactionId, 'method: _executePayLogic PayCardButtonView', {
                isValid: isValid,
                isNewCard: paymentForm.paymentCardDisplayer.isNewCard,
                isValidGlobal: paymentForm.isValidGlobal
            });
        } catch (error) {
            console.error('❌ Error en validación:', error);
            TrackerHelper.trackEventVariable('ERROR', 'VALIDATION_FAILED', this.transactionId, 'method: _executePayLogic PayCardButtonView');
            throw error;
        }

        if (!isValid) {
            TrackerHelper.trackEventVariable('ERROR', 'VALIDATION_FAILED_USER_BLOCKED', this.transactionId, 'method: _executePayLogic PayCardButtonView', {
                isNewCard: paymentForm.paymentCardDisplayer.isNewCard,
                isValidGlobal: paymentForm.isValidGlobal
            });
            return;
        }

        try {
            if (this.paymentForm.config.listeners && this.paymentForm.config.listeners.afterClickOnPay && typeof this.paymentForm.config.listeners.afterClickOnPay === 'function') {
                this.paymentForm.config.listeners.afterClickOnPay();
                TrackerHelper.trackEventVariable('SUCCESS', 'AFTER_CLICK_ON_PAY_CALLED', this.transactionId, 'method: _executePayLogic PayCardButtonView');
            }
        } catch (error) {
            console.error('❌ Error en afterClickOnPay:', error);
            TrackerHelper.trackEventVariable('ERROR', 'AFTER_CLICK_ON_PAY_FAILED', this.transactionId, 'method: _executePayLogic PayCardButtonView');
            throw error;
        }

        try {
            loadingMask.show();
        } catch (error) {
            console.error('❌ Error mostrando loading mask:', error);
            TrackerHelper.trackEventVariable('ERROR', 'LOADING_MASK_SHOW_FAILED', this.transactionId, 'method: _executePayLogic PayCardButtonView');
            throw error;
        }

        if (this.button) {
            try {
                this.enableButton(false);
            } catch (error) {
                console.error('❌ Error deshabilitando botón:', error);
                TrackerHelper.trackEventVariable('ERROR', 'BUTTON_DISABLE_FAILED', this.transactionId, 'method: _executePayLogic PayCardButtonView');
                throw error;
            }
        }

        var payment;
        var transaction;
        var authenticator;

        try {
            payment = paymentForm.paymentCardDisplayer.isNewCard ? paymentForm.getPaymentType() : paymentForm.getPaymentTokenType();
            transaction = paymentForm.transaction;
            authenticator = paymentForm.authenticator;
            payment.setRegisterFrequent(paymentForm.fields.saveCard?.getRawValue() ? paymentForm.fields.saveCard?.getRawValue() : false);
        } catch (error) {
            console.error('❌ Error preparando datos de pago:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_DATA_PREP_FAILED', this.transactionId, 'method: _executePayLogic PayCardButtonView');
            throw error;
        }

        try {
            this.sendToPay(payment, transaction, authenticator, me, loadingMask, loadingMaskFull);
            TrackerHelper.trackEventVariable('SUCCESS', 'SEND_TO_PAY_CALLED', this.transactionId, 'method: _executePayLogic PayCardButtonView');
        } catch (error) {
            console.error('❌ Error llamando sendToPay:', error);
            TrackerHelper.trackEventVariable('ERROR', 'SEND_TO_PAY_FAILED', this.transactionId, 'method: _executePayLogic PayCardButtonView');
            throw error;
        }
    }

    sendToPay(payment, transaction, authenticator, me, loadingMask, loadingMaskFull) {
        if (this.maxWaitTimer) {
            this.maxWaitTimer.stop();
            this.maxWaitTimer = null;
        }
        
        me.addBrowserSettings(payment);
        transaction.setPayment(payment);
        UtilHelper.addModeToTransaction(transaction, me.mode);
        if (transaction.order && (transaction.order.integrationMode === 1 || transaction.order.integrationMode === "1")) {
            transaction.order.integrationMode = 1;
        }


        switch (me.coreVersion) {
            case 1:
                try {
                    var transactionString = JSON.stringify(transaction);
                    var headers = null;
                    let signature;
                    if (me.hashingPaymentApp) {
                        signature = me.hashingPaymentApp;
                    } else {
                        signature = authenticator.signature;
                    }
                    if (transaction && transaction.order.uniqueIdentifier && transaction.order.uniqueIdentifier != '') {
                        headers = { 
                            identifier: authenticator.identifier,
                            signature: signature
                        };
                    }
                    else {
                        headers = {
                            identifier: authenticator.identifier,
                            signedElement: authenticator.signedElement,
                            signature: signature
                        };
                    }
                    headers['transaction-id'] = me.transactionId;
                    me.headers = headers;
                    
                    var url = EnvironmentHelper.getEnv().paymentEndpoint + 'orders/authorize';
                } catch (error) {
                    console.error('❌ Error preparando request de authorize v1:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_REQUEST_PREP_FAILED_V1', me.transactionId, 'method: sendToPay PayCardButtonView');
                    throw error;
                }

                try {
                    AjaxHelper.request({
                        url: url,
                        method: 'POST',
                        headers: headers,
                        contentType: 'application/json',
                        body: transactionString,
                        callback: async function (response, status) {
                            try {
                                if (status == 200 || status == 201) {
                                    if (response.success && response.data?.processor?.payment?.authentication?.authenticate &&
                                        response.data?.processor?.payment?.authentication?.type === 'THIRD') {
                                        
                                        TrackerHelper.trackEventVariable('SUCCESS', 'THIRD_PARTY_AUTH_REQUIRED_V1', me.transactionId, 'method: sendToPay PayCardButtonView', { 
                                            response: response,
                                            authenticationType: response.data?.processor?.payment?.authentication?.type,
                                            hasScripts: response.data.processor.payment.authentication.scripts ? true : false,
                                            scriptsCount: response.data.processor.payment.authentication.scripts ? response.data.processor.payment.authentication.scripts.length : 0
                                        });
                                        
                                        try {
                                            loadingMask.hide();
                                            loadingMaskFull.showDark();
                                        } catch (error) {
                                            console.error('❌ Error actualizando loading masks v1:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'LOADING_MASKS_UPDATE_FAILED_V1', me.transactionId, 'method: sendToPay PayCardButtonView');
                                            throw error;
                                        }

                                        try {
                                            const scripts = response.data.processor.payment.authentication.scripts;
                                            const cardinalJwtToken = response.data.processor.payment.authentication.parameters.cardinalJwtToken;
                                            const orderObject = JSON.parse(response.data.processor.payment.authentication.parameters.orderObject);
                                            const orderIdentifier = response.data.processor.order.uniqueIdentifier;

                                            scripts.forEach(script => {
                                                var containerSelector = '.epago-container';
                                                var containerEl = DOMHelper.querySingleElement(document, containerSelector);
                                                var scriptEl = document.createElement('script');
                                                scriptEl.onload = trackLoadLib(script);
                                                scriptEl.setAttribute('src', script);
                                                DOMHelper.appendNode(containerEl, scriptEl);
                                            });

                                            await new Promise(resolve => setTimeout(resolve, 2000)); // 2 segundos de espera

                                            me.onAuthenticationStepOne(orderIdentifier, cardinalJwtToken, orderObject);
                                            TrackerHelper.trackEventVariable('SUCCESS', 'AUTHENTICATION_STEP_ONE_CALLED_V1', me.transactionId, 'method: sendToPay PayCardButtonView');
                                        } catch (error) {
                                            console.error('❌ Error procesando autenticación v1:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'AUTHENTICATION_PROCESSING_FAILED_V1', me.transactionId, 'method: sendToPay PayCardButtonView',
                                                {
                                                    error: error.message || error
                                                }
                                            );
                                            throw error;
                                        }
                                    }
                                    else {
                                        try {
                                            loadingMask.hide();
                                            me.onResponse(response, 'CARDS');
                                        } catch (error) {
                                            console.error('❌ Error procesando respuesta v1:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_PROCESSING_FAILED_V1', me.transactionId, 'method: sendToPay PayCardButtonView',
                                                {
                                                    error: error.message || error
                                                }
                                            );
                                            throw error;
                                        }
                                    }
                                }
                                else {
                                    TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_SERVICE_ERROR_V1', me.transactionId, 'method: sendToPay PayCardButtonView', { 
                                        response: response, 
                                        status: status,
                                        error: 'Invalid status code'
                                    });
                                    
                                    try {
                                        loadingMask.hide();
                                        let code = 'ERROR.PAYMENT.AUTHORIZE-SERVICE';
                                        let text = 'ERROR.PAYMENT.AUTHORIZE-SERVICE';
                                        if (response?.data?.code == 'INVALID_ORDER_STATE') {
                                            code = 'ERROR.PAYMENT.INVALID-ORDER-STATE';
                                            text = 'ERROR.PAYMENT.INVALID-ORDER-STATE';
                                        }
                                        me.onErrorResponse(me, code, text);
                                    } catch (error) {
                                        console.error('❌ Error mostrando error response v1:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'ERROR_RESPONSE_SHOW_FAILED_V1', me.transactionId, 'method: sendToPay PayCardButtonView', {
                                            error: error.message || error
                                        });
                                        throw error;
                                    }
                                }
                            } catch (error) {
                                console.error('❌ Error en callback de authorize v1:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_CALLBACK_ERROR_V1', me.transactionId, 'method: sendToPay PayCardButtonView', { 
                                    response: response, 
                                    status: status,
                                    error: error.message || error
                                });
                                throw error;
                            }
                        }
                    });
                    TrackerHelper.trackEventVariable('SUCCESS', 'AUTHORIZE_REQUEST_SENT_V1', me.transactionId, 'method: sendToPay PayCardButtonView');
                } catch (error) {
                    console.error('❌ Error enviando request de authorize v1:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_REQUEST_FAILED_V1', me.transactionId, 'method: sendToPay PayCardButtonView', {
                        error: error.message || error
                    });
                    throw error;
                }

                break;
            case 2:
                try {
                    var requestBody = {
                        'uniqueIdentifier': transaction.order.uniqueIdentifier,
                        'payment': transaction.payment
                    };
                    
                    if (transaction.order && transaction.order.metadata) {
                        requestBody.metadata = transaction.order.metadata;
                    }
                    
                    // Agregar integrationMode al requestBody si existe
                    if (transaction.order && (transaction.order.integrationMode === 1 || transaction.order.integrationMode === "1")) {
                        if (!requestBody.order) {
                            requestBody.order = {};
                        }
                        requestBody.order.integrationMode = 1;
                    }
                    var transactionString = JSON.stringify(requestBody);
                    // si existe hashingPaymentApp, se usa, sino se usa el signature del authenticator
                    let signature;
                    if (me.hashingPaymentApp) {
                        signature = me.hashingPaymentApp;
                    } else {
                        signature = authenticator.signature;
                    }
                    var headers = {
                        'transaction-id': me.transactionId,
                        'identifier': authenticator.identifier,
                        'signedElement': authenticator.signedElement,
                        'signature': signature
                    };
                    me.headers = headers;
                    var url = EnvironmentHelper.getEnv().paymentV2Endpoint + 'authorize';
                } catch (error) {
                    console.error('❌ Error preparando request de authorize v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_REQUEST_PREP_FAILED_V2', me.transactionId, 'method: sendToPay PayCardButtonView', {
                        error: error.message || error
                    });
                    throw error;
                }

                try {
                    AjaxHelper.request({
                        url: url,
                        method: 'POST',
                        headers: headers,
                        contentType: 'application/json',
                        body: transactionString,
                        callback: async function (response, status) {
                            try {
                                if (status == 201) {
                                    if (response.success && response.data?.processor?.payment?.authentication?.origin?.data?.status == 'COMPLETED' && response.data?.code == 'REVIEW' &&
                                        (response.data?.processor?.payment?.authentication?.origin?.code == '3DS' || response.data?.processor?.payment?.authentication?.origin?.code == 'DM')) {
                                        
                                        TrackerHelper.trackEventVariable('SUCCESS', 'AUTH_REQUIRED_V2', me.transactionId, 'method: sendToPay PayCardButtonView', { 
                                            response: response,
                                            authOriginCode: response.data?.processor?.payment?.authentication?.origin?.code,
                                            authStatus: response.data?.processor?.payment?.authentication?.origin?.data?.status,
                                            threedsVersion: me.threedsVersion
                                        });
                                        
                                        try {
                                            loadingMask.hide();
                                            loadingMaskFull.showDark();
                                        } catch (error) {
                                            console.error('❌ Error actualizando loading masks v2:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'LOADING_MASKS_UPDATE_FAILED_V2', me.transactionId, 'method: sendToPay PayCardButtonView', {
                                                error: error.message || error
                                            });
                                            throw error;
                                        }

                                        if (me.threedsVersion == 1) {
                                            try {
                                                const fingerprintSessionId = response.data.processor.payment.authentication.origin.data.result[0].parameters.fingerprintSessionId;
                                                const orderIdentifier = response.data.processor.payment.authentication.origin.data.result[0].parameters.orderIdentifier;
                                                const accessToken = response.data.processor.payment.authentication.origin.data.result[0].parameters.accessToken;
                                                const orderObject = null; //JSON.parse(response.data.processor.payment.authentication.origin.data.result[0].parameters.orderObject);

                                                var containerSelector = '.epago-container';
                                                var containerEl = DOMHelper.querySingleElement(document, containerSelector);
                                                var scriptEl = document.createElement('script');
                                                scriptEl.onload = trackLoadLib(fingerprintSessionId);
                                                scriptEl.setAttribute('src', fingerprintSessionId);
                                                DOMHelper.appendNode(containerEl, scriptEl);

                                                await new Promise(resolve => setTimeout(resolve, 2000)); // 2 segundos de espera
                                                me.onAuthenticationStepOne(orderIdentifier, accessToken, orderObject);
                                                TrackerHelper.trackEventVariable('SUCCESS', 'AUTHENTICATION_STEP_ONE_CALLED_V2_V1', me.transactionId, 'method: sendToPay PayCardButtonView');
                                            } catch (error) {
                                                console.error('❌ Error procesando threeds v1:', error);
                                                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V1_PROCESSING_FAILED', me.transactionId, 'method: sendToPay PayCardButtonView', {
                                                    error: error.message || error
                                                });
                                                throw error;
                                            }
                                        }
                                        else {
                                            try {
                                                const fingerprintSessionId = response.data.processor.payment.authentication.origin.data.result[0].parameters.fingerprintSessionId;

                                                var containerSelector = '.epago-container';
                                                var containerEl = DOMHelper.querySingleElement(document, containerSelector);
                                                var scriptEl = document.createElement('script');
                                                scriptEl.onload = trackLoadLib(fingerprintSessionId);
                                                scriptEl.setAttribute('src', fingerprintSessionId);
                                                DOMHelper.appendNode(containerEl, scriptEl);

                                                const parameters = response.data.processor.payment.authentication.origin.data.result[0].parameters;
                                                
                                                if (response.data?.processor?.payment?.authentication?.origin?.code == '3DS') {
                                                    me.onSetDeviceCollection(parameters);
                                                    TrackerHelper.trackEventVariable('SUCCESS', 'DEVICE_COLLECTION_CALLED', me.transactionId, 'method: sendToPay PayCardButtonView');
                                                }
                                                else if (response.data?.processor?.payment?.authentication?.origin?.code == 'DM') {
                                                    me.onStartAuthentication(parameters);
                                                    TrackerHelper.trackEventVariable('SUCCESS', 'START_AUTHENTICATION_CALLED', me.transactionId, 'method: sendToPay PayCardButtonView');
                                                }
                                            } catch (error) {
                                                console.error('❌ Error procesando threeds v2:', error);
                                                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_PROCESSING_FAILED', me.transactionId, 'method: sendToPay PayCardButtonView', {
                                                    error: error.message || error
                                                });
                                                throw error;
                                            }
                                        }
                                    }
                                    else {
                                        try {
                                            loadingMask.hide();
                                            me.onResponse(response, 'CARDS');
                                        } catch (error) {
                                            console.error('❌ Error procesando respuesta v2:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_PROCESSING_FAILED_V2', me.transactionId, 'method: sendToPay PayCardButtonView', {
                                                error: error.message || error
                                            });
                                            throw error;
                                        }
                                    }
                                }
                                else {
                                    TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_SERVICE_ERROR_V2', me.transactionId, 'method: sendToPay PayCardButtonView', { 
                                        response: response, 
                                        status: status,
                                        error: 'Invalid status code'
                                    });
                                    
                                    try {
                                        loadingMask.hide();
                                        let code = 'ERROR.PAYMENT.AUTHORIZE-SERVICE';
                                        let text = 'ERROR.PAYMENT.AUTHORIZE-SERVICE';
                                        if (response?.message?.code == 'INVALID_ORDER_STATE') {
                                            code = 'ERROR.PAYMENT.INVALID-ORDER-STATE';
                                            text = 'ERROR.PAYMENT.INVALID-ORDER-STATE';
                                        }
                                        me.onErrorResponse(me, code, text);
                                    } catch (error) {
                                        console.error('❌ Error mostrando error response v2:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'ERROR_RESPONSE_SHOW_FAILED_V2', me.transactionId, 'method: sendToPay PayCardButtonView', {
                                            error: error.message || error
                                        });
                                        throw error;
                                    }
                                }
                            } catch (error) {
                                console.error('❌ Error en callback de authorize v2:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_CALLBACK_ERROR_V2', me.transactionId, 'method: sendToPay PayCardButtonView', { 
                                    response: response, 
                                    status: status,
                                    error: error.message || error
                                });
                                throw error;
                            }
                        }
                    });
                    TrackerHelper.trackEventVariable('SUCCESS', 'AUTHORIZE_REQUEST_SENT_V2', me.transactionId, 'method: sendToPay PayCardButtonView');
                } catch (error) {
                    console.error('❌ Error enviando request de authorize v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_REQUEST_FAILED_V2', me.transactionId, 'method: sendToPay PayCardButtonView');
                    TrackerHelper.trackEventVariable('ERROR', 'AUTHORIZE_REQUEST_FAILED_V2', me.transactionId, 'method: sendToPay PayCardButtonView', {
                        error: error.message || error
                    });
                    throw error;
                }

                break;
            default:
                const code = 'ERROR.PAYMENT.CORE-VERSION';
                const text = 'ERROR.PAYMENT.CORE-VERSION';
                me.onErrorResponse(me, code, text);
        }

    }

    async onErrorResponse(me, code, text) {
        if (this.maxWaitTimer) {
            this.maxWaitTimer.stop();
            this.maxWaitTimer = null;
        }
        
        if (me.paymentForm && me.paymentForm.loadingMask) {
            me.paymentForm.loadingMask.hide();
        }
        const response = {
            success: false,
            message: {
                code: code,
                text: text
            },
            data: {
                processor: {}
            }
        }
        me.onResponse(response, 'CARDS');
    }

    // Inicio de Implementación para Visa
    async onSetDeviceCollection(parameters) {
        var me = this;

        this.divMainAuthEl = DOMHelper.querySingleElement(document.body, this.config.selectors.mainContainer);
        if (this.divMainAuthEl) {
            DOMHelper.clearElement(this.divMainAuthEl);
        }
        else {
            var divMainAuthElData = DOMHelper.createElementFromString('<div epago-identifier="payment-authentication-main-container"></div>');
            this.divMainAuthEl = divMainAuthElData[0];
            DOMHelper.appendNode(document.body, me.divMainAuthEl);
        }

        var divAuthElData = DOMHelper.createElementFromString('<div epago-identifier="payment-authentication-container"><div epago-identifier="payment-close-modal-button">&times;</div></div>');
        me.divAuthEl = divAuthElData[0];
        DOMHelper.appendNode(me.divMainAuthEl, me.divAuthEl);

        var iframeEl = document.createElement('iframe');
        iframeEl.setAttribute('id', 'collection-iframe');
        iframeEl.setAttribute('name', 'collectionIframe');
        // iframeEl.setAttribute('epago-identifier', 'payment-authentication-collection-iframe');
        iframeEl.setAttribute('height', '10');
        iframeEl.setAttribute('width', '10');
        iframeEl.setAttribute('style', 'display:none');

        // DOMHelper.addClass(iframeEl, 'standar');
        // DOMHelper.addClass(me.divAuthEl, 'standar');
        DOMHelper.appendNode(me.divAuthEl, iframeEl);

        var form = document.createElement('form');
        form.setAttribute('id', 'collection-form');
        form.setAttribute('name', 'collectionForm');
        // form.setAttribute('epago-identifier', 'payment-authentication-collection-form');
        form.method = 'POST';
        form.action = parameters.deviceDataCollectionUrl;
        form.style = 'display:none';
        // form.target = 'payment-authentication-collection-iframe';
        form.target = 'collectionIframe';

        form.innerHTML += "<input type='hidden' name='JWT' value='" + parameters.accessToken + "'>";

        let elContainer = DOMHelper.querySingleElement(document, DEFAULT_CONFIG.selectors.container);
        elContainer.appendChild(form);
        form.submit();

        // Add event Listener
        var listener = function (event) {
            console.log('event', JSON.stringify(event));
            console.log('event.data', event.data);
            if (JSON.parse(event.data).MessageType == 'profile.completed') {
                me.onStartAuthentication(parameters);
                window.removeEventListener("message", listener);
            }
        };
        window.addEventListener('message', listener, false);
    }

    async onStartAuthentication(parameters) {
        try {
            var me = this,
                paymentForm = me.paymentForm,
                modalLayer = paymentForm.modalLayer,
                loadingMask = paymentForm.loadingMask,
                loadingMaskFull = paymentForm.loadingMaskFull;
            
            try {
                await new Promise(resolve => setTimeout(resolve, 2000)); // 2 segundos de espera
            } catch (error) {
                console.error('❌ Error en delay de start authentication:', error);
                TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_DELAY_FAILED', me.transactionId, 'method: onStartAuthentication PayCardButtonView');
                throw error;
            }

            try {
                var url = EnvironmentHelper.getEnv().paymentV2Endpoint + 'start-authentication/' + parameters.orderIdentifier;
                var headers = me.headers;
                headers['transaction-id'] = me.transactionId;
            } catch (error) {
                console.error('❌ Error preparando request de start authentication:', error);
                TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_REQUEST_PREP_FAILED', me.transactionId, 'method: onStartAuthentication PayCardButtonView');
                throw error;
            }

            try {
                AjaxHelper.request({
                    url: url,
                    method: 'POST',
                    headers: headers,
                    // headers: null,
                    contentType: 'application/json',
                    body: '',
                    callback: function (response, status) {
                        try {             
                            if (status == 201) {
                                if (response.success && response.data?.processor?.payment?.authentication?.origin?.code == '3DS' &&
                                    response.data?.processor?.payment?.authentication?.origin?.data?.status == 'PENDING_AUTHENTICATION' &&
                                    response.data?.code == 'REVIEW') {
                                    try {
                                        const parameters = response.data.processor.payment.authentication.origin.data.result[0].parameters;
                                        me.onSetAuthentication(parameters);
                                        TrackerHelper.trackEventVariable('SUCCESS', 'SET_AUTHENTICATION_CALLED', me.transactionId, 'method: onStartAuthentication PayCardButtonView');
                                    } catch (error) {
                                        console.error('❌ Error llamando onSetAuthentication:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'SET_AUTHENTICATION_FAILED', me.transactionId, 'method: onStartAuthentication PayCardButtonView');
                                        throw error;
                                    }
                                }
                                else {
                                    try {
                                        if (modalLayer.visible || loadingMaskFull.visible) {
                                            if (modalLayer.visible) {
                                                modalLayer.hide();
                                            }
                                            if (loadingMaskFull.visible) {
                                                loadingMaskFull.hide();
                                            }
                                        }
                                        // Ocultar loading al finalizar
                                        loadingMask.hide();
                                        me.onResponse(response, 'CARDS');
                                    } catch (error) {
                                        console.error('❌ Error procesando respuesta de start auth:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_RESPONSE_PROCESSING_FAILED', me.transactionId, 'method: onStartAuthentication PayCardButtonView');
                                        throw error;
                                    }
                                }
                            }
                            else {
                                TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_SERVICE_ERROR', me.transactionId, 'method: onStartAuthentication PayCardButtonView', { 
                                    response: response, 
                                    status: status,
                                    error: 'Invalid status code'
                                });
                                
                                try {
                                    if (modalLayer.visible || loadingMaskFull.visible) {
                                        if (modalLayer.visible) {
                                            modalLayer.hide();
                                        }
                                        if (loadingMaskFull.visible) {
                                            loadingMaskFull.hide();
                                        }
                                    }
                                    // Ocultar loading en caso de error
                                    loadingMask.hide();
                                    const code = 'ERROR.PAYMENT.START-AUTHENTICATION-SERVICE';
                                    const text = 'ERROR.PAYMENT.START-AUTHENTICATION-SERVICE';
                                    me.onErrorResponse(me, code, text);
                                    TrackerHelper.trackEventVariable('SUCCESS', 'START_AUTH_ERROR_SHOWN', me.transactionId, 'method: onStartAuthentication PayCardButtonView');
                                } catch (error) {
                                    console.error('❌ Error mostrando error de start auth:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_ERROR_SHOW_FAILED', me.transactionId, 'method: onStartAuthentication PayCardButtonView');
                                    throw error;
                                }
                            }
                        } catch (error) {
                            console.error('❌ Error en callback de start authentication:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_CALLBACK_ERROR', me.transactionId, 'method: onStartAuthentication PayCardButtonView', { 
                                response: response, 
                                status: status,
                                error: error.message || error
                            });
                            throw error;
                        }
                    }
                });
                TrackerHelper.trackEventVariable('SUCCESS', 'START_AUTH_REQUEST_SENT', me.transactionId, 'method: onStartAuthentication PayCardButtonView');
            } catch (error) {
                console.error('❌ Error enviando request de start authentication:', error);
                TrackerHelper.trackEventVariable('ERROR', 'START_AUTH_REQUEST_FAILED', me.transactionId, 'method: onStartAuthentication PayCardButtonView', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en onStartAuthentication:', error);
            TrackerHelper.trackEventVariable('ERROR', 'ON_START_AUTHENTICATION_FAILED', this.transactionId, 'method: onStartAuthentication PayCardButtonView', {
                error: error.message || error
            });
            throw error;
        }
    }

    async onSetAuthentication(parameters) {
        console.log('Inicializando Autenticación...');

        var me = this;

        this.divMainAuthEl = DOMHelper.querySingleElement(document.body, this.config.selectors.mainContainer);
        if (this.divMainAuthEl) {
            DOMHelper.clearElement(this.divMainAuthEl);
        }
        else {
            var divMainAuthElData = DOMHelper.createElementFromString('<div epago-identifier="payment-authentication-main-container"></div>');
            this.divMainAuthEl = divMainAuthElData[0];
            DOMHelper.appendNode(document.body, me.divMainAuthEl);
        }

        var divAuthElData = DOMHelper.createElementFromString('<div epago-identifier="payment-authentication-container"><div epago-identifier="payment-close-modal-button"></div></div>');
        me.divAuthEl = divAuthElData[0];
        DOMHelper.appendNode(me.divMainAuthEl, me.divAuthEl);

        var iframeEl = document.createElement('iframe');
        iframeEl.setAttribute('id', 'authentication-iframe');
        iframeEl.setAttribute('name', 'authenticationIframe');
        // iframeEl.setAttribute('epago-identifier', 'payment-authentication-collection-iframe');
        iframeEl.setAttribute('height', '750');
        iframeEl.setAttribute('width', '450');

        DOMHelper.addClass(iframeEl, 'cybersource');
        DOMHelper.addClass(me.divAuthEl, 'cybersource');
        DOMHelper.appendNode(me.divAuthEl, iframeEl);

        var form = document.createElement('form');
        form.setAttribute('id', 'authentication-form');
        form.setAttribute('name', 'authenticationForm');
        // form.setAttribute('epago-identifier', 'payment-authentication-collection-form');
        form.method = 'POST';
        form.action = parameters.stepUpUrl;
        form.style = 'display:none';
        // form.target = 'payment-authentication-collection-iframe';
        form.target = 'authenticationIframe';

        form.innerHTML += "<input type='hidden' name='JWT' value='" + parameters.accessToken + "'>";

        let elContainer = DOMHelper.querySingleElement(document, DEFAULT_CONFIG.selectors.container);
        elContainer.appendChild(form);
        form.submit();

        // Add event Listener
        var listener = function (event) {
            console.log('event.data', event.data);
            if (JSON.parse(event.data).MessageType == 'stepUp.acsRedirection') {
                // SHOW AUTHENTICATION
                DOMHelper.addClass(me.divMainAuthEl, 'authenticate-mode');
                DOMHelper.removeClass(me.divMainAuthEl, 'response-mode');
                DOMHelper.addClass(me.divAuthEl, 'authenticate-mode');
                console.log('stepUp.acsRedirection');
            }
            if (JSON.parse(event.data).MessageType == 'authentication.completed') {
                // CLEAR AUTHENTICATION
                if (me.divMainAuthEl) {
                    DOMHelper.clearElement(me.divMainAuthEl);
                    DOMHelper.addClass(me.divMainAuthEl, 'response-mode');
                }
                me.onEndAuthentication(parameters);
                window.removeEventListener("message", listener);
            }
        };
        window.addEventListener('message', listener, false);
    }

    async onEndAuthentication(parameters) {
        try {
            var me = this,
                paymentForm = me.paymentForm,
                modalLayer = paymentForm.modalLayer,
                loadingMask = paymentForm.loadingMask,
                loadingMaskFull = paymentForm.loadingMaskFull;

            try {
                await new Promise(resolve => setTimeout(resolve, 2000)); // 2 segundos de espera
            } catch (error) {
                console.error('❌ Error en delay de end authentication:', error);
                TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_DELAY_FAILED', me.transactionId, 'method: onEndAuthentication PayCardButtonView');
                throw error;
            }

            try {
                var url = EnvironmentHelper.getEnv().paymentV2Endpoint + 'end-authentication/' + parameters.orderIdentifier;;
                var headers = me.headers;
                headers['transaction-id'] = me.transactionId;
                
            } catch (error) {
                console.error('❌ Error preparando request de end authentication:', error);
                TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_REQUEST_PREP_FAILED', me.transactionId, 'method: onEndAuthentication PayCardButtonView');
                throw error;
            }

            try {
                AjaxHelper.request({
                    url: url,
                    method: 'POST',
                    headers: headers,
                    // headers: null,
                    contentType: 'application/json',
                    body: '',
                    callback: function (response, status) {
                        try {
                            if (status == 201) {
                                if (response.success && response.data?.origin?.code == '3DS' && response.data?.action == 'ACCEPT') {
                                    try {
                                        if (modalLayer.visible || loadingMaskFull.visible) {
                                            if (modalLayer.visible) {
                                                modalLayer.hide();
                                            }
                                            if (loadingMaskFull.visible) {
                                                loadingMaskFull.hide();
                                            }
                                        }
                                        // Ocultar loading al finalizar exitosamente
                                        loadingMask.hide();
                                        me.onResponse(response, 'CARDS');
                                        TrackerHelper.trackEventVariable('SUCCESS', 'END_AUTH_SUCCESS_PROCESSED', me.transactionId, 'method: onEndAuthentication PayCardButtonView');
                                    } catch (error) {
                                        console.error('❌ Error procesando éxito de end auth:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_SUCCESS_PROCESSING_FAILED', me.transactionId, 'method: onEndAuthentication PayCardButtonView', {
                                            error: error.message || error
                                        });
                                        throw error;
                                    }
                                }
                                else {   
                                    try {
                                        if (modalLayer.visible || loadingMaskFull.visible) {
                                            if (modalLayer.visible) {
                                                modalLayer.hide();
                                            }
                                            if (loadingMaskFull.visible) {
                                                loadingMaskFull.hide();
                                            }
                                        }
                                        // Ocultar loading al finalizar
                                        loadingMask.hide();
                                        me.onResponse(response, 'CARDS');
                                    } catch (error) {
                                        console.error('❌ Error procesando respuesta de end auth:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_RESPONSE_PROCESSING_FAILED', me.transactionId, 'method: onEndAuthentication PayCardButtonView');
                                        throw error;
                                    }
                                }
                            }
                            else {
                                TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_SERVICE_ERROR', me.transactionId, 'method: onEndAuthentication PayCardButtonView', { 
                                    response: response, 
                                    status: status,
                                    error: 'Invalid status code'
                                });
                                
                                try {
                                    if (modalLayer.visible || loadingMaskFull.visible) {
                                        if (modalLayer.visible) {
                                            modalLayer.hide();
                                        }
                                        if (loadingMaskFull.visible) {
                                            loadingMaskFull.hide();
                                        }
                                    }
                                    // Ocultar loading en caso de error
                                    loadingMask.hide();
                                    const code = 'ERROR.PAYMENT.END-AUTHENTICATION-SERVICE';
                                    const text = 'ERROR.PAYMENT.END-AUTHENTICATION-SERVICE';
                                    me.onErrorResponse(me.code, text);
                                } catch (error) {
                                    console.error('❌ Error mostrando error de end auth:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_ERROR_SHOW_FAILED', me.transactionId, 'method: onEndAuthentication PayCardButtonView', {
                                        error: error.message || error
                                    });
                                    throw error;
                                }
                            }
                        } catch (error) {
                            console.error('❌ Error en callback de end authentication:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_CALLBACK_ERROR', me.transactionId, 'method: onEndAuthentication PayCardButtonView', { 
                                response: response, 
                                status: status,
                                error: error.message || error
                            });
                            throw error;
                        }
                    }
                });
                TrackerHelper.trackEventVariable('SUCCESS', 'END_AUTH_REQUEST_SENT', me.transactionId, 'method: onEndAuthentication PayCardButtonView');
            } catch (error) {
                console.error('❌ Error enviando request de end authentication:', error);
                TrackerHelper.trackEventVariable('ERROR', 'END_AUTH_REQUEST_FAILED', me.transactionId, 'method: onEndAuthentication PayCardButtonView');
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en onEndAuthentication:', error);
            TrackerHelper.trackEventVariable('ERROR', 'ON_END_AUTHENTICATION_FAILED', this.transactionId, 'method: onEndAuthentication PayCardButtonView');
            throw error;
        }
    }

    // Validación de estado
    checkResponseArrive(me, authenticator, paymentIdentifier, checkInterval, startTime, maxWait) {
        try {
            var url = EnvironmentHelper.getEnv().getOrdersEndpoint + paymentIdentifier;
            var headers = {
                identifier: authenticator.identifier,
                'transaction-id': me.transactionId,
            };
            var me = this,
                paymentForm = me.paymentForm,
                modalLayer = paymentForm.modalLayer,
                loadingMask = paymentForm.loadingMask,
                loadingMaskFull = paymentForm.loadingMaskFull,
                authenticationClosed = paymentForm.authenticationClosed;


            setTimeout(function () {
                try {
                    AjaxHelper.request({
                        url: url,
                        method: 'GET',
                        headers: headers,
                        contentType: 'application/json',
                        callback: function (response, status) {
                            try {
                                
                                var allreadyResponded = false;
                                switch (status) {
                                    case -500:
                                        if (maxWait > 0 && (Date.now() - startTime) > maxWait) {
                                            TrackerHelper.trackEventVariable('ERROR', 'CHECK_RESPONSE_MAXWAIT_TIMEOUT', me.transactionId, 'method: checkResponseArrive PayCardButtonView', { 
                                                maxWait: maxWait,
                                                elapsedTime: Date.now() - startTime
                                            });
                                            
                                            try {
                                                if (modalLayer.visible || loadingMaskFull.visible) {
                                                    me.clearAuthentication();
                                                    if (modalLayer.visible) {
                                                        modalLayer.hide();
                                                    }
                                                    if (loadingMaskFull.visible) {
                                                        loadingMaskFull.hide();
                                                    }
                                                }
                                                // Ocultar loading al finalizar con timeout
                                                loadingMask.hide();
                                                const code = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                const text = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                me.onErrorResponse(me, code, text);
                                                TrackerHelper.trackEventVariable('SUCCESS', 'CHECK_RESPONSE_TIMEOUT_ERROR_SHOWN', me.transactionId, 'method: checkResponseArrive PayCardButtonView');
                                            } catch (error) {
                                                console.error('❌ Error mostrando timeout error:', error);
                                                TrackerHelper.trackEventVariable('ERROR', 'CHECK_RESPONSE_TIMEOUT_ERROR_SHOW_FAILED', me.transactionId, 'method: checkResponseArrive PayCardButtonView');
                                                throw error;
                                            }
                                        }
                                        else {
                                            if (!allreadyResponded && !authenticationClosed) {
                                                me.checkResponseArrive(me, authenticator, paymentIdentifier, checkInterval, startTime, maxWait);
                                            }
                                        }
                                        break;
                                    case 200:
                                        if (response.success) {
                                            if (response.data.status) {
                                                if (response.data.status == 'P') {
                                                    try {
                                                        if (modalLayer.visible || loadingMaskFull.visible) {
                                                            me.clearAuthentication();
                                                            if (modalLayer.visible) {
                                                                modalLayer.hide();
                                                            }
                                                            if (loadingMaskFull.visible) {
                                                                loadingMaskFull.hide();
                                                            }
                                                        }
                                                        // Ocultar loading al finalizar exitosamente
                                                        loadingMask.hide();
                                                        me.onResponse(response.data.paymentResult, 'APP');
                                                        allreadyResponded = true;
                                                    } catch (error) {
                                                        console.error('❌ Error procesando pago exitoso:', error);
                                                        TrackerHelper.trackEventVariable('ERROR', 'CHECK_RESPONSE_PAYMENT_PROCESSING_FAILED', me.transactionId, 'method: checkResponseArrive PayCardButtonView');
                                                        throw error;
                                                    }
                                                }
                                                if (response.data.status == 'C') {
                                                    try {
                                                        if (loadingMaskFull.visible) {
                                                            modalLayer.show();
                                                            loadingMaskFull.hide();
                                                            me.showAuthentication();
                                                        }
                                                    } catch (error) {
                                                        console.error('❌ Error mostrando autenticación:', error);
                                                        TrackerHelper.trackEventVariable('ERROR', 'CHECK_RESPONSE_AUTHENTICATION_SHOW_FAILED', me.transactionId, 'method: checkResponseArrive PayCardButtonView', {
                                                            error: error.message || error
                                                        });
                                                        throw error;
                                                    }
                                                }
                                            }
                                        }

                                        if (maxWait > 0 && (Date.now() - startTime) > maxWait) {
                                            try {
                                                if (modalLayer.visible || loadingMaskFull.visible) {
                                                    me.clearAuthentication();
                                                    if (modalLayer.visible) {
                                                        modalLayer.hide();
                                                    }
                                                    if (loadingMaskFull.visible) {
                                                        loadingMaskFull.hide();
                                                    }
                                                }
                                                // Ocultar loading al finalizar con timeout
                                                loadingMask.hide();
                                                const code = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                const text = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                me.onErrorResponse(me, code, text);
                                            } catch (error) {
                                                console.error('❌ Error mostrando timeout error 200:', error);
                                                TrackerHelper.trackEventVariable('ERROR', 'CHECK_RESPONSE_TIMEOUT_ERROR_SHOW_FAILED_200', me.transactionId, 'method: checkResponseArrive PayCardButtonView', {
                                                    error: error.message || error
                                                });
                                                throw error;
                                            }
                                        }
                                        else {
                                            if (!allreadyResponded && !authenticationClosed) {
                                                me.checkResponseArrive(me, authenticator, paymentIdentifier, checkInterval, startTime, maxWait);
                                            }
                                        }
                                        break;
                                    default:
                                        try {
                                            if (modalLayer.visible || loadingMaskFull.visible) {
                                                if (modalLayer.visible) {
                                                    modalLayer.hide();
                                                }
                                                if (loadingMaskFull.visible) {
                                                    loadingMaskFull.hide();
                                                }
                                            }
                                            // Ocultar loading en caso de error
                                            loadingMask.hide();
                                            const code = 'ERROR.PAYMENT.CHECK-RESPONSE-SERVICE';
                                            const text = 'ERROR.PAYMENT.CHECK-RESPONSE-SERVICE';
                                            me.onErrorResponse(me, code, text);
                                        } catch (error) {
                                            console.error('❌ Error mostrando service error:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'CHECK_RESPONSE_SERVICE_ERROR_SHOW_FAILED', me.transactionId, 'method: checkResponseArrive PayCardButtonView', {
                                                error: error.message || error
                                            });
                                            throw error;
                                        }
                                }
                            } catch (error) {
                                console.error('❌ Error en callback de check response:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'CHECK_RESPONSE_CALLBACK_ERROR', me.transactionId, 'method: checkResponseArrive PayCardButtonView', { 
                                    response: response, 
                                    status: status,
                                    error: error.message || error
                                });
                                throw error;
                            }
                        }
                    });
                    TrackerHelper.trackEventVariable('SUCCESS', 'CHECK_RESPONSE_REQUEST_SENT', me.transactionId, 'method: checkResponseArrive PayCardButtonView');
                } catch (error) {
                    console.error('❌ Error enviando request de check response:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'CHECK_RESPONSE_REQUEST_FAILED', me.transactionId, 'method: checkResponseArrive PayCardButtonView');
                    throw error;
                }
            }, checkInterval);
        } catch (error) {
            console.error('❌ Error crítico en checkResponseArrive:', error);
            TrackerHelper.trackEventVariable('ERROR', 'CHECK_RESPONSE_ARRIVE_FAILED', this.transactionId, 'method: checkResponseArrive PayCardButtonView');
            throw error;
        }
    }

    /**
     * Inicializa el sistema de detección y tracking del iframe de Cardinal Commerce
     * @returns {Function} Función findCardinalIframe configurada
     */
    _initializeCardinalIframeTracker() {
        const me = this;
        
        if (!me._cardinalIframeTracked) {
            me._cardinalIframeTracked = new Set();
        }
        
        if (!me._cardinalIframeRetryCount) {
            me._cardinalIframeRetryCount = 0;
        }
        if (!me._cardinalIframeSearching) {
            me._cardinalIframeSearching = false;
        }
        if (!me._cardinalIframeTimeoutId) {
            me._cardinalIframeTimeoutId = null;
        }
        const MAX_RETRIES = 12; 
        const RETRY_INTERVAL = 5000;
        /**
         * Analiza un iframe y extrae su información
         * @param {HTMLIFrameElement} iframe - Elemento iframe a analizar
         * @returns {Object|null} Información del iframe o null si hay error
         */
        const analyzeIframe = (iframe) => {
            try {
                const iframeInfo = {
                    element: iframe,
                    id: iframe.id || '',
                    src: iframe.src || '',
                    name: iframe.name || '',
                    width: iframe.offsetWidth,
                    height: iframe.offsetHeight,
                    className: iframe.className || '',
                    parent: iframe.parentElement?.tagName || 'N/A'
                };
                
                let iframeDoc = null;
                let corsError = false;
                
                try {
                    iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
                } catch (e) {
                    corsError = true;
                }
                
                if (iframeDoc) {
                    iframeInfo.document = iframeDoc;
                    iframeInfo.headElement = iframeDoc.head;
                    iframeInfo.bodyElement = iframeDoc.body;
                    iframeInfo.head = iframeInfo.headElement?.innerHTML || null;
                    iframeInfo.body = iframeInfo.bodyElement?.innerHTML || null;
                }
                
                iframeInfo.hasContentDocument = !!iframeDoc;
                iframeInfo.corsError = corsError;
                
                return iframeInfo;
            } catch (error) {
                console.error('Error analizando iframe:', error);
                return null;
            }
        };
        
        /**
         * Verifica si un iframe es de Cardinal Commerce
         * @param {Object} iframeInfo - Información del iframe
         * @returns {boolean}
         */
        const isCardinalIframe = (iframeInfo) => {
            const id = iframeInfo.id.toLowerCase();
            const name = iframeInfo.name.toLowerCase();
            const src = iframeInfo.src.toLowerCase();
            
            return id.includes('cardinal') || 
                   id.includes('cca') ||
                   name.includes('cardinal') ||
                   src.includes('cardinal') || 
                   src.includes('acs');
        };
        
        /**
         * Verifica si un iframe es visible y tiene dimensiones válidas
         * @param {HTMLIFrameElement} iframe - Elemento iframe
         * @param {string} id - ID del iframe
         * @returns {boolean}
         */
        const isIframeVisible = (iframe, id) => {
            return iframe.offsetWidth > 0 && 
                   iframe.offsetHeight > 0 && 
                   iframe.offsetParent !== null && 
                   iframe.style.display !== 'none' &&
                   !id.includes('tmx_tags');
        };
        
        /**
         * Encuentra el iframe principal del challenge de Cardinal
         * @param {Array} cardinalIframes - Lista de iframes candidatos
         * @returns {Object|null} Iframe principal o null
         */
        const findMainCardinalIframe = (cardinalIframes) => {
            if (cardinalIframes.length === 0) {
                return null;
            }
            
            // Prioridad 1: Cardinal-CCA-IFrame (iframe del challenge)
            const ccaIframe = cardinalIframes.find(iframe => 
                iframe.id === 'Cardinal-CCA-IFrame' || 
                iframe.id.toLowerCase().includes('cca-iframe')
            );
            if (ccaIframe) return ccaIframe;
            
            // Prioridad 2: Iframes visibles grandes con Cardinal en el ID
            const largeVisibleIframe = cardinalIframes.find(iframe => 
                iframe.width >= 400 && 
                iframe.height >= 300 && 
                iframe.id.toLowerCase().includes('cardinal')
            );
            if (largeVisibleIframe) return largeVisibleIframe;
            
            // Prioridad 3: Cualquier iframe Cardinal excepto collector
            const nonCollectorIframe = cardinalIframes.find(iframe => 
                iframe.id.toLowerCase().includes('cardinal') && 
                !iframe.id.toLowerCase().includes('collector')
            );
            if (nonCollectorIframe) return nonCollectorIframe;
            
            // Prioridad 4: Cualquier iframe visible
            const visibleIframe = cardinalIframes.find(iframe => 
                iframe.width > 0 && iframe.height > 0
            );
            if (visibleIframe) return visibleIframe;
            
            // Fallback: primer iframe encontrado
            return cardinalIframes[0];
        };
        
        /**
         * Verifica si el body del iframe contiene un formulario
         * @param {Object} iframeInfo - Información del iframe
         * @returns {boolean}
         */
        const hasFormInBody = (iframeInfo) => {
            if (!iframeInfo.body && !iframeInfo.bodyElement) {
                return false;
            }
            
            if (iframeInfo.body) {
                if (iframeInfo.body.includes('<form') || iframeInfo.body.includes('form')) {
                    return true;
                }
            }
            
            if (iframeInfo.bodyElement) {
                return !!iframeInfo.bodyElement.querySelector('form');
            }
            
            return false;
        };
        
        /**
         * Construye el payload para el tracker
         * @param {Object} iframeInfo - Información del iframe
         * @param {boolean} isMain - Indica si es el iframe principal
         * @returns {Object} Payload del tracker
         */
        const buildTrackerPayload = (iframeInfo, isMain = false) => {
            return {
                method: 'checkResponseArrive PayCardButtonView',
                id: iframeInfo.id,
                width: iframeInfo.width,
                height: iframeInfo.height,
                visible: iframeInfo.width > 0 && iframeInfo.height > 0,
                body: hasFormInBody(iframeInfo),
                hasContentDocument: iframeInfo.hasContentDocument,
                corsError: iframeInfo.corsError,
                isMain: isMain
            };
        };
        
        /**
         * Envía el tracker del iframe si corresponde
         * @param {Object} iframeInfo - Información del iframe
         * @returns {void}
         */
        const sendIframeTracker = (iframeInfo) => {
            if (!iframeInfo || !iframeInfo.id) {
                const errorTrackerKey = 'CARDINAL_IFRAME_DISPLAY_ERROR';
                if (me._cardinalIframeTracked.has(errorTrackerKey)) {
                    return; // Ya se envió el error
                }
                
                const errorTrackerData = {
                    error: 'Iframe de Cardinal no encontrado',
                    paymentId: me.paymentForm?.transaction?.payment?.paymentId || 'N/A',
                    transactionId: me.transactionId,
                    method: 'sendIframeTracker PayCardButtonView',
                    iframeId: 'N/A',
                    iframeWidth: 'N/A',
                    iframeHeight: 'N/A'
                };
                
                try {
                    TrackerHelper.trackEventVariable(
                        'ERROR',
                        'CARDINAL_IFRAME_DISPLAY_ERROR',
                        me.transactionId,
                        errorTrackerData
                    );
                    me._cardinalIframeTracked.add(errorTrackerKey);
                } catch (error) {
                    console.error('Error enviando tracker de error del iframe:', error);
                }
                return;
            }
            
            // Verificar si es collector - no trackear collectors
            const isCollector = iframeInfo.id.toLowerCase().includes('collector');
            if (isCollector) {
                return;
            }
            
            // Verificar si es un iframe de Cardinal
            const isCardinal = isCardinalIframe(iframeInfo);
            if (!isCardinal) {
                return;
            }
            
            const isMainIframe = iframeInfo.id === 'Cardinal-CCA-IFrame' || 
                                 iframeInfo.id.toLowerCase().includes('cca-iframe');
            
            const trackerKey = `${iframeInfo.id}_${iframeInfo.width}_${iframeInfo.height}`;
            
            if (me._cardinalIframeTracked.has(trackerKey)) {
                return; // Ya fue trackeado
            }
            
            try {
                const trackerData = buildTrackerPayload(iframeInfo, isMainIframe);
                TrackerHelper.trackEventVariable(
                    'SUCCESS',
                    'CARDINAL_IFRAME_DISPLAY',
                    me.transactionId,
                    trackerData
                );
                me._cardinalIframeTracked.add(trackerKey);
            } catch (error) {
                console.error('Error enviando tracker del iframe:', error);
            }
        };
        
        /**
         * Expone el iframe en window para debugging
         * @param {Object} iframeInfo - Información del iframe
         * @param {Array} allIframes - Lista de todos los iframes encontrados
         * @returns {void}
         */
        const exposeIframeForDebugging = (iframeInfo, allIframes) => {
            window.cardinalIframe = iframeInfo.element;
            window.cardinalIframeContent = {
                document: iframeInfo.document,
                head: iframeInfo.headElement,
                body: iframeInfo.bodyElement,
                headHTML: iframeInfo.head,
                bodyHTML: iframeInfo.body,
                allIframes: allIframes
            };
        };
        
        /**
         * Función principal para encontrar y procesar el iframe de Cardinal
         * @returns {Object|null} Iframe principal encontrado o null
         */
        const findCardinalIframe = () => {
            if (me._cardinalIframeSearching) {
                return null;
            }
            me._cardinalIframeSearching = true;
            if (me._cardinalIframeTimeoutId) {
                clearTimeout(me._cardinalIframeTimeoutId);
                me._cardinalIframeTimeoutId = null;
            }
            const allIframes = document.querySelectorAll('iframe');
            const cardinalIframes = [];
            
            // Analizar todos los iframes y filtrar los de Cardinal
            allIframes.forEach((iframe) => {
                const iframeInfo = analyzeIframe(iframe);
                if (!iframeInfo) {
                    return;
                }
                
                const isCardinal = isCardinalIframe(iframeInfo);
                const isVisible = isIframeVisible(iframe, iframeInfo.id);
                const isLargeVisible = isVisible && iframe.offsetWidth >= 400 && iframe.offsetHeight >= 300;
                
                if (isCardinal || isLargeVisible) {
                    cardinalIframes.push(iframeInfo);
                }
            });
            
            const mainIframe = findMainCardinalIframe(cardinalIframes);
            
            if (mainIframe) {
                me._cardinalIframeRetryCount = 0;
                me._cardinalIframeSearching = false; // Liberar bandera
                sendIframeTracker(mainIframe);
                exposeIframeForDebugging(mainIframe, cardinalIframes);
                return mainIframe;
            }
            
            if (cardinalIframes.length > 0) {
                me._cardinalIframeRetryCount = 0;
                me._cardinalIframeSearching = false;
                sendIframeTracker(cardinalIframes[0]);
                window.cardinalIframe = cardinalIframes[0].element;
                return cardinalIframes[0];
            }
            
            me._cardinalIframeRetryCount++;
            if (me._cardinalIframeRetryCount >= MAX_RETRIES) {
                me._cardinalIframeSearching = false;
                sendIframeTracker(null);
                return null;
            }
            
            me._cardinalIframeSearching = false;
            me._cardinalIframeTimeoutId = setTimeout(() => {
                findCardinalIframe();
            }, RETRY_INTERVAL);
            return null;
        };
        
        return findCardinalIframe;
    }

    /**
     * Bloquea todos los elementos interactivos del fondo cuando el challenge está activo
     */
    _blockBackgroundForChallenge() {
        var me = this;
        
        // Evitar múltiples bloqueos
        if (me.isChallengeBlocked) {
            return;
        }
        
        me.isChallengeBlocked = true;
        me.disabledElementsForChallenge = [];
        me.disabledSelectsForChallenge = [];
        
        // 1. Deshabilitar TODOS los selects del documento
        var allSelects = document.querySelectorAll('select');
        for (var i = 0; i < allSelects.length; i++) {
            var select = allSelects[i];
            
            // Excluir selects dentro del modalLayer o iframes de Cardinal
            var modalLayer = document.querySelector('[epago-identifier="modal-layer"]');
            var isInModal = modalLayer && modalLayer.contains(select);
            var isCardinalIframe = select.closest('iframe') && (
                select.closest('iframe').id.toLowerCase().includes('cardinal') ||
                select.closest('iframe').id.toLowerCase().includes('cca')
            );
            
            if (isInModal || isCardinalIframe) {
                continue;
            }
            
            me.disabledSelectsForChallenge.push({
                element: select,
                disabled: select.disabled,
                tabIndex: select.getAttribute('tabindex'),
                pointerEvents: select.style.pointerEvents || ''
            });
            
            select.disabled = true;
            select.setAttribute('tabindex', '-1');
            select.style.pointerEvents = 'none';
            select.style.opacity = '0.5';
            select.setAttribute('data-epago-disabled-by-challenge', 'true');
        }
        
        // 2. Deshabilitar otros elementos interactivos
        var interactiveSelectors = 'input, button, textarea, a[href], [epago-identifier="payment-button"], [epago-identifier="action-button"], [epago-identifier="card-list"]';
        var allElements = DOMHelper.query(document, interactiveSelectors);
        var modalLayer = document.querySelector('[epago-identifier="modal-layer"]');
        
        for (var i = 0; i < allElements.length; i++) {
            var element = allElements[i];
            
            // Excluir elementos dentro del modalLayer o iframes de Cardinal
            var isInModal = modalLayer && modalLayer.contains(element);
            var isCardinalIframe = element.closest('iframe') && (
                element.closest('iframe').id.toLowerCase().includes('cardinal') ||
                element.closest('iframe').id.toLowerCase().includes('cca')
            );
            
            if (isInModal || isCardinalIframe || element.hasAttribute('data-epago-disabled-by-loading')) {
                continue;
            }
            
            if (!element.disabled && !element.hasAttribute('data-epago-disabled-by-challenge')) {
                me.disabledElementsForChallenge.push({
                    element: element,
                    disabled: element.disabled,
                    tabIndex: element.getAttribute('tabindex'),
                    readOnly: element.readOnly
                });
                
                if (element.tagName === 'A') {
                    if (!element.hasAttribute('tabindex')) {
                        element.setAttribute('tabindex', '-1');
                    }
                } else {
                    element.disabled = true;
                }
                element.setAttribute('data-epago-disabled-by-challenge', 'true');
                
                if (!element.hasAttribute('tabindex')) {
                    element.setAttribute('tabindex', '-1');
                }
            }
        }
        
        // 3. Agregar event listeners para bloquear Tab, Enter, clicks
        me._attachChallengeEventHandlers();
    }
    
    /**
     * Restaura todos los elementos bloqueados cuando el challenge se completa
     */
    _unblockBackgroundAfterChallenge() {
        var me = this;
        
        if (!me.isChallengeBlocked) {
            return;
        }
        
        me.isChallengeBlocked = false;
        
        // 1. Restaurar selects
        for (var i = 0; i < me.disabledSelectsForChallenge.length; i++) {
            var item = me.disabledSelectsForChallenge[i];
            var select = item.element;
            
            select.disabled = item.disabled;
            select.style.pointerEvents = item.pointerEvents;
            select.style.opacity = '';
            select.removeAttribute('data-epago-disabled-by-challenge');
            
            if (item.tabIndex !== null) {
                select.setAttribute('tabindex', item.tabIndex);
            } else {
                select.removeAttribute('tabindex');
            }
        }
        
        // 2. Restaurar otros elementos
        for (var i = 0; i < me.disabledElementsForChallenge.length; i++) {
            var item = me.disabledElementsForChallenge[i];
            var element = item.element;
            
            if (element.tagName !== 'A') {
                element.disabled = item.disabled;
            }
            element.removeAttribute('data-epago-disabled-by-challenge');
            
            if (item.tabIndex !== null) {
                element.setAttribute('tabindex', item.tabIndex);
            } else {
                element.removeAttribute('tabindex');
            }
        }
        
        // 3. Remover event listeners
        me._detachChallengeEventHandlers();
        
        me.disabledElementsForChallenge = [];
        me.disabledSelectsForChallenge = [];
    }
    
    /**
     * Agrega event handlers para bloquear interacciones durante el challenge
     */
    _attachChallengeEventHandlers() {
        var me = this;
        
        // Handler de teclado
        if (!me.challengeKeyboardHandler) {
            me.challengeKeyboardHandler = function(event) {
                if (!me.isChallengeBlocked) {
                    return;
                }
                
                if (event.key === 'Tab' || event.key === 'Enter') {
                    event.preventDefault();
                    event.stopPropagation();
                    return false;
                }
            };
            document.addEventListener('keydown', me.challengeKeyboardHandler, true);
        }
        
        // Handler de clicks
        if (!me.challengeClickHandler) {
            me.challengeClickHandler = function(event) {
                if (!me.isChallengeBlocked) {
                    return;
                }
                
                var target = event.target;
                var modalLayer = document.querySelector('[epago-identifier="modal-layer"]');
                
                // Si el click es dentro del modalLayer o un iframe de Cardinal, permitir
                var isInModal = modalLayer && modalLayer.contains(target);
                var isCardinalIframe = target.closest('iframe') && (
                    target.closest('iframe').id.toLowerCase().includes('cardinal') ||
                    target.closest('iframe').id.toLowerCase().includes('cca')
                );
                
                if (isInModal || isCardinalIframe) {
                    return;
                }
                
                // Bloquear clicks fuera del challenge
                event.preventDefault();
                event.stopPropagation();
                event.stopImmediatePropagation();
                return false;
            };
            document.addEventListener('click', me.challengeClickHandler, true);
            document.addEventListener('mousedown', me.challengeClickHandler, true);
            document.addEventListener('dblclick', me.challengeClickHandler, true);
        }
    }
    
    /**
     * Remueve los event handlers del challenge
     */
    _detachChallengeEventHandlers() {
        var me = this;
        
        if (me.challengeKeyboardHandler) {
            document.removeEventListener('keydown', me.challengeKeyboardHandler, true);
            me.challengeKeyboardHandler = null;
        }
        
        if (me.challengeClickHandler) {
            document.removeEventListener('click', me.challengeClickHandler, true);
            document.removeEventListener('mousedown', me.challengeClickHandler, true);
            document.removeEventListener('dblclick', me.challengeClickHandler, true);
            me.challengeClickHandler = null;
        }
    }

    // Inicio de Implementación para Cardinal
    async onAuthenticationStepOne(orderIdentifier, cardinalJwtToken, orderObject) {
        console.log('Inicializado Step One - Cardinal...');

        var me = this,
            paymentForm = me.paymentForm,
            modalLayer = paymentForm.modalLayer,
            loadingMaskFull = paymentForm.loadingMaskFull;

        var authenticator = paymentForm.authenticator;

        Cardinal.configure({
            logging: {
                level: "verbose"
            }
        });

        Cardinal.on('payments.setupComplete', function (setupCompleteData) {
            console.log('payments.setupComplete', JSON.stringify(setupCompleteData));
            var headers = me.headers;
            headers['transaction-id'] = me.transactionId;
            if (me.coreVersion == 1) {
                try {
                    var url = EnvironmentHelper.getEnv().threedsToolsEndpoint + 'start-authentication/' + orderIdentifier;
                } catch (error) {
                    console.error('❌ Error preparando request de threeds start auth:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_START_AUTH_REQUEST_PREP_FAILED', me.transactionId, 'method: checkResponseArrive PayCardButtonView');
                    throw error;
                }
                
                try {
                    AjaxHelper.request({
                        url: url,
                        method: 'POST',
                        headers: headers,
                        contentType: 'application/json',
                        body: '',
                        callback: function (response, status) {
                            try {
                                switch (status) {
                                    case 200:
                                        if (response.success && response.data && response.data.processor && response.data.processor.payment && response.data.processor.payment.authentication && response.data.processor.payment.authentication.authenticate) {
                                            try {
                                                var authenticationData = {
                                                    url: response.data.processor.payment.authentication.url,
                                                    payload: response.data.processor.payment.authentication.parameters.payload,
                                                    transactionId: response.data.processor.payment.authentication.parameters.transactionId
                                                };

                                                if (loadingMaskFull.visible) {
                                                    modalLayer.show();
                                                    loadingMaskFull.hide();
                                                    me._blockBackgroundForChallenge();

                                                    Cardinal.continue('cca', {
                                                        AcsUrl: authenticationData.url,
                                                        Payload: authenticationData.payload
                                                    }, {
                                                        OrderDetails: {
                                                            TransactionId: authenticationData.transactionId
                                                        }
                                                    });
                                                    TrackerHelper.trackEventVariable('SUCCESS', 'AFTER_CHALLENGE_INVOKED', me.transactionId, {
                                                        method: "checkResponseArrive PayCardButtonView",
                                                        orderIdentifier: orderIdentifier,
                                                        authenticationData: authenticationData
                                                    });

                                                    const findCardinalIframe = me._initializeCardinalIframeTracker();

                                                    setTimeout(findCardinalIframe, 100);
                                                    setTimeout(findCardinalIframe, 1000);

                                                    Cardinal.on('ui.render', function () {
                                                        TrackerHelper.trackEvent('SBIRD_UI_RENDERED', orderIdentifier);
                                                        me._blockBackgroundForChallenge();
                                                        setTimeout(findCardinalIframe, 200);
                                                    });

                                                    Cardinal.on("payments.validated", function (data, jwt) {
                                                        TrackerHelper.trackEventVariable('SUCCESS', 'SBIRD_PAYMENT_VALIDATED', me.transactionId, {
                                                            method: "checkResponseArrive",
                                                            orderIdentifier: orderIdentifier,
                                                            data: JSON.stringify(data),
                                                        });
                                                        console.log('payments.validated', 'data', JSON.stringify(data));
                                                        console.log('payments.validated', 'jwt', JSON.stringify(jwt));

                                                        me._unblockBackgroundAfterChallenge();
                                                        me.onAuthenticationStepTwo(orderIdentifier);
                                                        Cardinal.off("payments.validated");
                                                        console.log('payments.validated-completed');
                                                    });
                                                }
                                            } catch (error) {
                                                console.error('❌ Error procesando challenge:', error);
                                                TrackerHelper.trackEventVariable('ERROR', 'CHALLENGE_PROCESSING_FAILED', me.transactionId, 'method: checkResponseArrive PayCardButtonView');
                                                me._unblockBackgroundAfterChallenge();
                                                throw error;
                                            }
                                        }
                                        else {
                                            
                                            try {
                                                me._unblockBackgroundAfterChallenge();
                                                if (modalLayer.visible || loadingMaskFull.visible) {
                                                    if (modalLayer.visible) {
                                                        modalLayer.hide();
                                                    }
                                                    if (loadingMaskFull.visible) {
                                                        loadingMaskFull.hide();
                                                    }
                                                }
                                                // Ocultar loading al finalizar sin autenticación
                                                me.paymentForm.loadingMask.hide();
                                                me.onResponse(response, 'CARDS');
                                                TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_RESULT_PROCESSED', me.transactionId, 'method: checkResponseArrive PayCardButtonView');
                                            } catch (error) {
                                                console.error('❌ Error procesando resultado threeds:', error);
                                                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_RESULT_PROCESSING_FAILED', me.transactionId, {
                                                    error: error.message || error
                                                });
                                                throw error;
                                            }
                                        }
                                        break;
                                    case 500:
                                        me.checkResponseArrive(me, authenticator, orderIdentifier, 3000, Date.now(), me.maxWait);
                                        break;
                                    default:
                                        TrackerHelper.trackEvent('START_AUTHENTICATION_ERROR_RECEIVED', orderIdentifier);
                                        TrackerHelper.trackEventVariable('ERROR', 'THREEDS_START_AUTH_SERVICE_ERROR', me.transactionId, 'method: checkResponseArrive PayCardButtonView', { 
                                            response: response, 
                                            status: status,
                                            error: 'Invalid status code',
                                            orderIdentifier: orderIdentifier
                                        });
                                        
                                        try {
                                            me._unblockBackgroundAfterChallenge();
                                            if (modalLayer.visible || loadingMaskFull.visible) {
                                                if (modalLayer.visible) {
                                                    modalLayer.hide();
                                                }
                                                if (loadingMaskFull.visible) {
                                                    loadingMaskFull.hide();
                                                }
                                            }
                                            // Ocultar loading en caso de error
                                            me.paymentForm.loadingMask.hide();
                                            const code = 'ERROR.PAYMENT.START-AUTHENTICATION-SERVICE';
                                            const text = 'ERROR.PAYMENT.START-AUTHENTICATION-SERVICE';
                                            me.onErrorResponse(me, code, text);
                                            TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_START_AUTH_ERROR_SHOWN', me.transactionId, 'method: checkResponseArrive PayCardButtonView');
                                        } catch (error) {
                                            console.error('❌ Error mostrando error de threeds start auth:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'THREEDS_START_AUTH_ERROR_SHOW_FAILED', me.transactionId, 'method: checkResponseArrive');
                                            throw error;
                                        }
                                }
                            } catch (error) {
                                console.error('❌ Error en callback de threeds start authentication:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_START_AUTH_CALLBACK_ERROR', me.transactionId, { 
                                    method: 'checkResponseArrive',
                                    response: response, 
                                    status: status,
                                    error: error.message || error,
                                    orderIdentifier: orderIdentifier
                                });
                                throw error;
                            }
                        }
                    });
                    TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_START_AUTH_REQUEST_SENT', me.transactionId, 'method: checkResponseArrive');
                } catch (error) {
                    console.error('❌ Error enviando request de threeds start auth:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_START_AUTH_REQUEST_FAILED', me.transactionId, 'method: checkResponseArrive');
                    throw error;
                }
            }
            else {
                try {
                    var url = EnvironmentHelper.getEnv().paymentV2Endpoint + 'start-authentication/' + orderIdentifier;
                    var headers = me.headers;
                    headers['transaction-id'] = me.transactionId;
                    
                    TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_START_AUTH_REQUEST_PREPARED', me.transactionId, 'method: checkResponseArrive', { 
                        url: url,
                        orderIdentifier: orderIdentifier,
                        headers: headers,
                        coreVersion: me.coreVersion
                    });
                } catch (error) {
                    console.error('❌ Error preparando request de threeds v2 start auth:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_START_AUTH_REQUEST_PREP_FAILED', me.transactionId, 'method: checkResponseArrive');
                    throw error;
                }

                try {
                    AjaxHelper.request({
                        url: url,
                        method: 'POST',
                        headers: headers,
                        contentType: 'application/json',
                        body: '',
                        callback: function (response, status) {
                            try {
                                TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_START_AUTH_RESPONSE_RECEIVED', me.transactionId, 'method: checkResponseArrive', { 
                                    response: response, 
                                    status: status,
                                    responseType: typeof response,
                                    orderIdentifier: orderIdentifier
                                });
                                
                                if (status == 201) {
                                    if (response.success && response.data?.processor?.payment?.authentication?.origin?.code == '3DS' &&
                                        response.data?.processor?.payment?.authentication?.origin?.data?.status == 'PENDING_AUTHENTICATION' &&
                                        response.data?.code == 'REVIEW') {
                                        try {
                                            var authenticationData = {
                                                url: response.data.processor.payment.authentication.origin.data.result[0].parameters.acsUrl,
                                                payload: response.data.processor.payment.authentication.origin.data.result[0].parameters.pareq,
                                                transactionId: response.data.processor.payment.authentication.origin.data.result[0].parameters.acsTransactionId
                                            };

                                            if (loadingMaskFull.visible) {
                                                modalLayer.show();
                                                loadingMaskFull.hide();
                                                me._blockBackgroundForChallenge();

                                                Cardinal.on('ui.close', function () {
                                                    TrackerHelper.trackEvent('SBIRD_UI_CLOSED', orderIdentifier);
                                                    me._unblockBackgroundAfterChallenge();
                                                });

                                                Cardinal.continue('cca', {
                                                    AcsUrl: authenticationData.url,
                                                    Payload: authenticationData.payload
                                                }, {
                                                    OrderDetails: {
                                                        TransactionId: authenticationData.transactionId
                                                    }
                                                });
                                                TrackerHelper.trackEventVariable('SUCCESS', 'AFTER_CHALLENGE_INVOKED_V2', me.transactionId, {
                                                    method: "checkResponseArrive",
                                                    orderIdentifier: orderIdentifier,
                                                    authenticationData: authenticationData
                                                });

                                                const findCardinalIframe = me._initializeCardinalIframeTracker();

                                                setTimeout(findCardinalIframe, 100);
                                                setTimeout(findCardinalIframe, 1000);

                                                Cardinal.on('ui.render', function () {
                                                    TrackerHelper.trackEvent('SBIRD_UI_RENDERED', orderIdentifier);
                                                    me._blockBackgroundForChallenge();
                                                    setTimeout(findCardinalIframe, 200);
                                                });

                                                Cardinal.on("payments.validated", function (data, jwt) {
                                                    TrackerHelper.trackEventVariable('SUCCESS', 'SBIRD_PAYMENT_VALIDATED_V2', me.transactionId, {
                                                        method: "checkResponseArrive",
                                                        orderIdentifier: orderIdentifier,
                                                        data: JSON.stringify(data),
                                                    });
                                                    console.log('payments.validated', 'data', JSON.stringify(data));
                                                    console.log('payments.validated', 'jwt', JSON.stringify(jwt));

                                                    me._unblockBackgroundAfterChallenge();
                                                    me.onAuthenticationStepTwo(orderIdentifier);
                                                    Cardinal.off("payments.validated");
                                                    console.log('payments.validated-completed');
                                                });
                                            }
                                        } catch (error) {
                                            console.error('❌ Error procesando challenge v2:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'CHALLENGE_PROCESSING_FAILED_V2', me.transactionId, 'method: checkResponseArrive');
                                            me._unblockBackgroundAfterChallenge();
                                            throw error;
                                        }
                                    }
                                    else {            
                                        try {
                                            me._unblockBackgroundAfterChallenge();
                                            if (modalLayer.visible || loadingMaskFull.visible) {
                                                if (modalLayer.visible) {
                                                    modalLayer.hide();
                                                }
                                                if (loadingMaskFull.visible) {
                                                    loadingMaskFull.hide();
                                                }
                                            }
                                            // Ocultar loading al finalizar sin autenticación
                                            me.paymentForm.loadingMask.hide();
                                            me.onResponse(response, 'CARDS');
                                            TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_RESULT_PROCESSED', me.transactionId, 'method: checkResponseArrive');
                                        } catch (error) {
                                            console.error('❌ Error procesando resultado threeds v2:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_RESULT_PROCESSING_FAILED', me.transactionId, 'method: checkResponseArrive');
                                            throw error;
                                        }
                                    }
                                }
                                else {
                                    TrackerHelper.trackEvent('START_AUTHENTICATION_ERROR_RECEIVED', orderIdentifier);
                                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_START_AUTH_SERVICE_ERROR', me.transactionId, 'method: checkResponseArrive', { 
                                        response: response, 
                                        status: status,
                                        error: 'Invalid status code',
                                        orderIdentifier: orderIdentifier
                                    });
                                    
                                    try {
                                        me._unblockBackgroundAfterChallenge();
                                        if (modalLayer.visible || loadingMaskFull.visible) {
                                            if (modalLayer.visible) {
                                                modalLayer.hide();
                                            }
                                            if (loadingMaskFull.visible) {
                                                loadingMaskFull.hide();
                                            }
                                        }
                                        // Ocultar loading en caso de error
                                        me.paymentForm.loadingMask.hide();
                                        const code = 'ERROR.PAYMENT.START-AUTHENTICATION-SERVICE';
                                        const text = 'ERROR.PAYMENT.START-AUTHENTICATION-SERVICE';
                                        me.onErrorResponse(me, code, text);
                                        TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_START_AUTH_ERROR_SHOWN', me.transactionId, 'method: checkResponseArrive');
                                    } catch (error) {
                                        console.error('❌ Error mostrando error de threeds v2 start auth:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_START_AUTH_ERROR_SHOW_FAILED', me.transactionId, 'method: checkResponseArrive');
                                        throw error;
                                    }
                                }
                            } catch (error) {
                                console.error('❌ Error en callback de threeds v2 start authentication:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_START_AUTH_CALLBACK_ERROR', me.transactionId, 'method: checkResponseArrive', { 
                                    response: response, 
                                    status: status,
                                    error: error.message || error,
                                    orderIdentifier: orderIdentifier
                                });
                                throw error;
                            }
                            console.log('payments.start-authentication-completed');
                        }
                    });
                    TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_START_AUTH_REQUEST_SENT', me.transactionId, 'method: checkResponseArrive');
                } catch (error) {
                    console.error('❌ Error enviando request de threeds v2 start auth:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_START_AUTH_REQUEST_FAILED', me.transactionId, 'method: checkResponseArrive');
                    throw error;
                }
            }
        });

        Cardinal.setup("init", {
            jwt: cardinalJwtToken,
            order: orderObject
        });
    }

    async onAuthenticationStepTwo(orderIdentifier) {
        var me = this,
            paymentForm = me.paymentForm,
            modalLayer = paymentForm.modalLayer,
            loadingMask = paymentForm.loadingMask,
            loadingMaskFull = paymentForm.loadingMaskFull;

        if (me.coreVersion == 1) {
            try {
                var url = EnvironmentHelper.getEnv().threedsToolsEndpoint + 'end-authentication/' + orderIdentifier;
                var headers = me.headers;
                headers['transaction-id'] = me.transactionId;
            } catch (error) {
                console.error('❌ Error preparando request de threeds end auth:', error);
                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_END_AUTH_REQUEST_PREP_FAILED', me.transactionId, 'method: onAuthenticationStepTwo');
                throw error;
            }

            try {
                AjaxHelper.request({
                    url: url,
                    method: 'POST',
                    headers: headers,
                    contentType: 'application/json',
                    body: '',
                    callback: function (response, status) {
                        try {
                            try {
                                if (modalLayer.visible || loadingMaskFull.visible) {
                                    if (modalLayer.visible) {
                                        modalLayer.hide();
                                    }
                                    if (loadingMaskFull.visible) {
                                        loadingMaskFull.hide();
                                    }
                                }

                                if (status == 200 || status == 201) {
                                    console.log('STEP2-COMPLETED');
                                    // Ocultar loading al finalizar exitosamente
                                    loadingMask.hide();
                                    TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_END_AUTH_SUCCESS', me.transactionId, 'method: onAuthenticationStepTwo', {
                                        orderIdentifier: orderIdentifier,
                                        response: response
                                    });
                                }
                                else {
                                    // Ocultar loading en caso de error
                                    loadingMask.hide();
                                    const code = 'ERROR.PAYMENT.END-AUTHENTICATION-SERVICE';
                                    const text = 'ERROR.PAYMENT.END-AUTHENTICATION-SERVICE';
                                    me.onErrorResponse(me, code, text);
                                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_END_AUTH_SERVICE_ERROR', me.transactionId, 'method: onAuthenticationStepTwo', { 
                                        response: response, 
                                        status: status,
                                        error: 'Invalid status code',
                                        orderIdentifier: orderIdentifier
                                    });
                                }
                                console.log('payments.end-authentication-completed');
                                me.onResponse(response, 'CARDS');
                            } catch (error) {
                                console.error('❌ Error procesando response de threeds end auth:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_END_AUTH_RESPONSE_PROCESSING_FAILED', me.transactionId, 'method: onAuthenticationStepTwo');
                                throw error;
                            }
                        } catch (error) {
                            console.error('❌ Error en callback de threeds end authentication:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'THREEDS_END_AUTH_CALLBACK_ERROR', me.transactionId, 'method: onAuthenticationStepTwo', { 
                                response: response, 
                                status: status,
                                error: error.message || error,
                                orderIdentifier: orderIdentifier
                            });
                            throw error;
                        }
                    }
                });
                TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_END_AUTH_REQUEST_SENT', me.transactionId, 'method: onAuthenticationStepTwo');
            } catch (error) {
                console.error('❌ Error enviando request de threeds end auth:', error);
                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_END_AUTH_REQUEST_FAILED', me.transactionId, 'method: onAuthenticationStepTwo');
                throw error;
            }
        }
        else {
            try {
                var url = EnvironmentHelper.getEnv().paymentV2Endpoint + 'end-authentication/' + orderIdentifier;
                var headers = me.headers;
                headers['transaction-id'] = me.transactionId;
            } catch (error) {
                console.error('❌ Error preparando request de threeds v2 end auth:', error);
                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_END_AUTH_REQUEST_PREP_FAILED', me.transactionId, 'method: onAuthenticationStepTwo');
                throw error;
            }

            try {
                AjaxHelper.request({
                    url: url,
                    method: 'POST',
                    headers: headers,
                    contentType: 'application/json',
                    body: '',
                    callback: function (response, status) {
                        try {
                            
                            try {
                                if (modalLayer.visible || loadingMaskFull.visible) {
                                    if (modalLayer.visible) {
                                        modalLayer.hide();
                                    }
                                    if (loadingMaskFull.visible) {
                                        loadingMaskFull.hide();
                                    }
                                }

                                if (status == 201 && response.success) {
                                    console.log('STEP2-COMPLETED');
                                    // Ocultar loading al finalizar exitosamente
                                    loadingMask.hide();

                                    console.log('payments.end-authentication-completed');
                                    me.onResponse(response, 'CARDS');
                                    TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_END_AUTH_SUCCESS', me.transactionId, 'method: onAuthenticationStepTwo', {
                                        orderIdentifier: orderIdentifier,
                                        response: response
                                    });
                                }
                                else {
                                    // Ocultar loading en caso de error
                                    loadingMask.hide();
                                    const code = 'ERROR.PAYMENT.END-AUTHENTICATION-SERVICE';
                                    const text = 'ERROR.PAYMENT.END-AUTHENTICATION-SERVICE';
                                    me.onErrorResponse(me, code, text);
                                    TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_END_AUTH_SERVICE_ERROR', me.transactionId, 'method: onAuthenticationStepTwo', { 
                                        response: response, 
                                        status: status,
                                        error: 'Invalid status code or response',
                                        orderIdentifier: orderIdentifier
                                    });
                                }
                            } catch (error) {
                                console.error('❌ Error procesando response de threeds v2 end auth:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_END_AUTH_RESPONSE_PROCESSING_FAILED', me.transactionId, 'method: onAuthenticationStepTwo', {
                                    error: error.message || error
                                });
                                throw error;
                            }
                        } catch (error) {
                            console.error('❌ Error en callback de threeds v2 end authentication:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_END_AUTH_CALLBACK_ERROR', me.transactionId, 'method: onAuthenticationStepTwo', { 
                                response: response, 
                                status: status,
                                error: error.message || error,
                                orderIdentifier: orderIdentifier
                            });
                            throw error;
                        }
                    }
                });
                TrackerHelper.trackEventVariable('SUCCESS', 'THREEDS_V2_END_AUTH_REQUEST_SENT', me.transactionId, 'method: onAuthenticationStepTwo');
            } catch (error) {
                console.error('❌ Error enviando request de threeds v2 end auth:', error);
                TrackerHelper.trackEventVariable('ERROR', 'THREEDS_V2_END_AUTH_REQUEST_FAILED', me.transactionId, 'method: onAuthenticationStepTwo');
                throw error;
            }
        }
    }
    // Fin de Implementación para Cardinal

    onResponse(responseData, paymentMethod) {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            response = listeners.response ? listeners.response : ObjectHelper.emptyFunction;
        response(responseData, paymentMethod);
    }


    addBrowserSettings(payment) {
        const javaEnabled = navigator.javaEnabled();
        const language = navigator.language;
        const colorDepth = screen.colorDepth;
        const screenHeight = screen.height;
        const screenWidth = screen.width;
        const timeZoneOffset = new Date().getTimezoneOffset();
        if (!payment.clientRequest) {
            payment.clientRequest = {
                browserParameters: {}
            };
        } else {
            if (!payment.clientRequest.browserParameters) {
                payment.clientRequest.browserParameters = {};
            }
        }
        payment.clientRequest.browserParameters['deviceType'] = 'BROWSER';
        payment.clientRequest.browserParameters['javaEnabled'] = javaEnabled;
        payment.clientRequest.browserParameters['language'] = language;
        payment.clientRequest.browserParameters['colorDepth'] = colorDepth;
        payment.clientRequest.browserParameters['screenHeight'] = screenHeight;
        payment.clientRequest.browserParameters['screenWidth'] = screenWidth;
        payment.clientRequest.browserParameters['timeZoneOffset'] = timeZoneOffset;
    }

    setButtonAmountText(amountText) {
        DOMHelper.appendNode(this.button, `Pagar ${amountText}`);
    }

    setProcessorPartner(processorPartner) {
        if (processorPartner) {
            this.logoPartnerEl = DOMHelper.querySingleElement(
                this.paymentForm.formElement,
                this.config.selectors.logoPartner
            );
            DOMHelper.addClass(this.logoPartnerEl, processorPartner.processorIdentifier.processor.code);
        }
    }

    setProcessors(processors) {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            showPaymentMethods = listeners.showPaymentMethods ? listeners.showPaymentMethods : ObjectHelper.emptyFunction;
        showPaymentMethods(processors);
    }

    showAuthentication() {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            showChallenge = listeners.showChallenge ? listeners.showChallenge : ObjectHelper.emptyFunction;
        showChallenge();
    }
    clearAuthentication() {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            clearChallenge = listeners.clearChallenge ? listeners.clearChallenge : ObjectHelper.emptyFunction;
        clearChallenge();
    }
}

const trackLoadLib = (libName) => {
    libName = validateOnlineMetrix(libName);
    TrackerHelper.trackEvent('LIB_LOADED', null, { libName })
}

const validateOnlineMetrix = (libName) => {
    const baseUrl = "https://h.online-metrix.net/fp/tags.js?";

    // Verificar si la URL contiene la base URL
    if (libName.startsWith(baseUrl)) {
        const queryString = libName.substring(baseUrl.length);
        const lastFour = queryString.slice(-4);
        const maskedQueryString = '*'.repeat(queryString.length - 4) + lastFour;
        libName = baseUrl + maskedQueryString;
        return libName;
    } else {
        return libName;
    }
}

const DEFAULT_CONFIG = {
    selectors: {
        logoPartner: '[epago-identifier=logo-partner]',
        button: '[epago-identifier=payment-button]',

        container: '[epago-identifier=payment-authentication-container]'
    }
}