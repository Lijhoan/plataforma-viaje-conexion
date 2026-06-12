import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import LocaleService from "../../locale/LocaleService";
import PayAppButtonView from "../button/PayAppButtonView";
import ErrorDisplayerView from "../displayer/ErrorDisplayerView";
import LoadingMaskSnippet from "../../snippet/LoadingMaskSnippet";
import ResponseDisplayerView from "../displayer/ResponseDisplayerView";
import PaymentPaymentType from "../../types/PaymentPaymentType";
import ModalLayerSnippet from "../../snippet/ModalLayerSnippet";
import BrowserSettingsFieldView from "../field/BrowserSettingsFieldView";
import PaymentAppDisplayerView from "../displayer/PaymentAppDisplayerView";
import DocumentTypeFieldView from "../field/DocumentTypeFieldView";
import DocumentNumberFieldView from "../field/DocumentNumberFieldView";
import CellphoneNumberFieldView from "../field/CellphoneNumberFieldView";
import AuthenticationAppDisplayerView from "../displayer/AuthenticationAppDisplayerView";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class PaymentAppFormView {
    constructor(config) {
        try {
            this.processors = config.processors;
            this.processorFeatures = config.processorFeatures;
            this.mode = config.mode;
            this.transactionId = config.transactionId;
            this.identifierOrder = config.identifierOrder;
            // this.version = config.version;
            this.visualConfig = config.visualConfig;
            this.maxWait = config.maxWait;
            this.hidePayButton = config.hidePayButton === true;
            this.timerAgora = config.visualConfig && config.visualConfig['timer-agora'] 
                ? config.visualConfig['timer-agora'] 
                : 180000; // 3 minutos por defecto para autenticación AGORAWEB
            // this.brands = config.brands;
            
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CONFIG_MIX_FAILED', this.transactionId, 'method: constructor PaymentAppFormView');
                throw error;
            }
            
            try {
                this.localeService = config.localeService ? config.localeService : (new LocaleService());
            } catch (error) {
                console.error('❌ Error inicializando LocaleService:', error);
                TrackerHelper.trackEventVariable('ERROR', 'LOCALE_SERVICE_INIT_FAILED', this.transactionId, 'method: constructor PaymentAppFormView');
                throw error;
            }
            
            this.transaction = config.transaction;
            this.authenticator = config.authenticator;
            this.formElement = config.el;
            this.listeners = config.listeners;
            this.authenticationClosed = false;
            
            try {
                this.wrapper = DOMHelper.querySingleElement(this.formElement, this.config.selectors.paymentWrapper);
            } catch (error) {
                console.error('❌ Error encontrando wrapper element:', error);
                TrackerHelper.trackEventVariable('ERROR', 'WRAPPER_ELEMENT_NOT_FOUND', this.transactionId, 'method: constructor PaymentAppFormView');
                throw error;
            }
            
            this.fields = {};
            this.errors = {};
            
            try {
                this.loadingMask = new LoadingMaskSnippet({
                    container: this.wrapper
                });
                this.loadingMaskFull = new LoadingMaskSnippet({
                    container: document.body
                });
                this.modalLayer = new ModalLayerSnippet({
                    container: document.body
                });} catch (error) {
                console.error('❌ Error inicializando snippets:', error);
                TrackerHelper.trackEventVariable('ERROR', 'SNIPPETS_INIT_FAILED', this.transactionId, 'method: constructor PaymentAppFormView');
                throw error;
            }
            } catch (error) {
            console.error('❌ Error crítico en constructor PaymentAppFormView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_FORM_VIEW_CONSTRUCTOR_FAILED', this.transactionId, 'method: constructor PaymentAppFormView');
            throw error;
        }
    }
    getEl() {
        return this.formElement;
    }
    initializer() {
        try {
            if (this.mode == 'STANDAR' || this.mode == 'CAPTURE') {
                try {
                    this.initDocumentTypeField();
                    this.initDocumentNumberField();
                    this.initCellphoneNumberField();
                } catch (error) {
                    console.error('❌ Error inicializando campos de documento:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'DOCUMENT_FIELDS_INIT_FAILED', this.transactionId, 'method: initializer PaymentAppFormView');
                    throw error;
                }
                
                if (this.mode == 'CAPTURE') {
                    try {
                        this.initBrowserSettingsField();
                    } catch (error) {
                        console.error('❌ Error inicializando browser settings field:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'BROWSER_SETTINGS_FIELD_INIT_FAILED', this.transactionId, 'method: initializer PaymentAppFormView');
                        throw error;
                    }
                }
            }
            
            try {
                this.initPayButton();
            } catch (error) {
                console.error('❌ Error inicializando pay button:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_BUTTON_INIT_FAILED', this.transactionId, 'method: initializer PaymentAppFormView');
                throw error;
            }
            if (this.hidePayButton) {
                var sectionEl = DOMHelper.querySingleElement(this.getEl(), '[epago-container="section-card-button"]');
                if (sectionEl) {
                    sectionEl.style.display = 'none';
                }
                if (this.wrapper) {
                    DOMHelper.addClass(this.wrapper, 'hide-pay-button');
                }
            }
            try {
                this.initErrorDisplayer();
                this.initResponseDisplayer();
                this.initPaymentAppDisplayer();
                this.initAuthenticationAppDisplayer();
            } catch (error) {
                console.error('❌ Error inicializando displayers:', error);
                TrackerHelper.trackEventVariable('ERROR', 'DISPLAYERS_INIT_FAILED', this.transactionId, 'method: initializer PaymentAppFormView');
                throw error;
            }
            
            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_APP_FORM_VIEW_INITIALIZED', this.transactionId, 'method: initializer PaymentAppFormView');
        } catch (error) {
            console.error('❌ Error crítico en initializer PaymentAppFormView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_FORM_VIEW_INITIALIZER_FAILED', this.transactionId, 'method: initializer PaymentAppFormView');
            throw error;
        }
    }
    initDocumentTypeField() {
        var me = this;
        this.fields.documentType = new DocumentTypeFieldView({
            paymentForm: this,
            listeners: {
                focus: function () {
                    // me.onDocumentTypeFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.documentType ? true : false, me.errors.documentType);
                },
                blur: function () {
                    // me.onDocumentTypeFocus(false);
                    me.validateField('documentType');
                },
                change: function (input, value) {
                    me.fields.documentNumber.setDocumentType(me.fields.documentType.getRawValue());
                    // Value(value);
                },
                validate: function (valid, message) {
                    if (!valid) {
                        me.errors.documentType = message;
                    } else {
                        me.errors.documentType = null;
                    }
                }
            }
        });
    }
    initDocumentNumberField() {
        var me = this;
        this.fields.documentNumber = new DocumentNumberFieldView({
            paymentForm: this,
            listeners: {
                focus: function () {
                    // me.onDocumentNumberFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.documentNumber ? true : false, me.errors.documentNumber);
                },
                blur: function () {
                    // me.onDocumentNumberFocus(false);
                    me.validateField('documentNumber');
                },
                change: function (input, value) {
                    // me.cardDisplayer.setDocumentNumberValue(value);
                },
                validate: function (valid, message) {
                    if (!valid) {
                        me.errors.documentNumber = message;
                    } else {
                        me.errors.documentNumber = null;
                    }
                }
            }
        });
    }
    initCellphoneNumberField() {
        var me = this;
        this.fields.cellphoneNumber = new CellphoneNumberFieldView({
            paymentForm: this,
            listeners: {
                focus: function () {
                    // me.onDocumentNumberFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.cellphoneNumber ? true : false, me.errors.cellphoneNumber);
                },
                blur: function () {
                    // me.onDocumentNumberFocus(false);
                    me.validateField('cellphoneNumber');
                },
                change: function (input, value) {
                    // me.cardDisplayer.setDocumentNumberValue(value);
                },
                validate: function (valid, message) {
                    if (!valid) {
                        me.errors.cellphoneNumber = message;
                    } else {
                        me.errors.cellphoneNumber = null;
                    }
                }
            }
        });
    }
    initBrowserSettingsField() {
        var me = this;
        me.fields.browserSettings = new BrowserSettingsFieldView({
            paymentForm: this,
        });
    }
    initErrorDisplayer() {
        var me = this;
        this.errorDisplayer = new ErrorDisplayerView({
            paymentForm: me
        });
    }
    initResponseDisplayer() {
        var me = this;
        me.responseDisplayer = new ResponseDisplayerView({
            paymentForm: me,
            listeners: {
                doAction: function (responseType, paymentMethod) {
                    switch (responseType) {
                        case 'success':
                            window.print();
                            break;
                        case 'warning':
                            // me.paymentCardDisplayer.setBrands(me.transaction.settings.brands);
                            // me.paymentCardDisplayer.setRetryMode(true);
                            // me.paymentCardDisplayer.show();
                            break;
                        case 'pending':
                            window.print();
                            break;
                        case 'error':
                            if (paymentMethod === 'CARDS') {
                                // me.paymentCardDisplayer.setBrands(me.transaction.settings.brands);
                                // me.paymentCardDisplayer.setRetryMode(true);
                                // me.paymentCardDisplayer.show();
                            }
                            else if (paymentMethod === 'BANKS') {
                                // me.paymentMethodsDisplayer.show();
                            }
                            break;
                    }
                }
            }
        });
    }
    initPaymentAppDisplayer() {
        var me = this;
        var paymentForm = me;
        me.paymentAppDisplayer = new PaymentAppDisplayerView({
            paymentForm: me
        });
        me.paymentAppDisplayer.show();
    }
    initAuthenticationAppDisplayer() {
        try {
            var me = this;
            me.authenticationDisplayer = new AuthenticationAppDisplayerView({
                transactionId: me.transactionId,
                paymentForm: me,
                listeners: {
                    doCloseAuthentication: function () {
                        try {
                            TrackerHelper.trackEventVariable('ERROR', 'AUTHENTICATION_CLOSED_BY_USER', me.transactionId, 'method: initAuthenticationAppDisplayer PaymentAppFormView');
                            
                            if (me.modalLayer.visible || me.loadingMaskFull.visible) {
                                try {
                                    if (me.modalLayer.visible) {
                                        me.modalLayer.hide();
                                    }
                                    if (me.loadingMaskFull.visible) {
                                        me.loadingMaskFull.hide();
                                    }
                                } catch (error) {
                                    console.error('❌ Error ocultando modal y loading:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'MODAL_AND_LOADING_HIDE_FAILED', me.transactionId, 'method: initAuthenticationAppDisplayer PaymentAppFormView');
                                    throw error;
                                }
                            }

                            var responseData = {
                                success: false,
                                message: {
                                    code: 'ERROR.PAYMENT.CHECK-RESPONSE-CANCELED',
                                    text: 'ERROR.PAYMENT.CHECK-RESPONSE-CANCELED'
                                },
                            };
                            var messageType = 'error';
                            var messageText = responseData.message.text;
                            
                            try {
                                me.responseDisplayer.show(messageType, messageText, null, responseData);
                            } catch (error) {
                                console.error('❌ Error mostrando respuesta cancelada:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'CANCELED_RESPONSE_SHOW_FAILED', me.transactionId, 'method: initAuthenticationAppDisplayer PaymentAppFormView');
                                throw error;
                            }
                            
                            if (me.listeners.afterPay && typeof me.listeners.afterPay === 'function') {
                                try {
                                    me.listeners.afterPay(responseData);
                                    TrackerHelper.trackEvent('AFTERPAY_INVOKED', null, {from: 'doCloseAuthentication', type: 'APP'});
                                } catch (error) {
                                    console.error('❌ Error llamando afterPay para cancelación:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'AFTERPAY_CANCELED_FAILED', me.transactionId, 'method: initAuthenticationAppDisplayer PaymentAppFormView');
                                    throw error;
                                }
                            }
                        } catch (error) {
                            console.error('❌ Error en doCloseAuthentication:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'DO_CLOSE_AUTHENTICATION_ERROR', me.transactionId, 'method: initAuthenticationAppDisplayer PaymentAppFormView');
                            throw error;
                        }
                    }
                }
            });
        } catch (error) {
            console.error('❌ Error crítico en initAuthenticationAppDisplayer:', error);
            TrackerHelper.trackEventVariable('ERROR', 'INIT_AUTHENTICATION_APP_DISPLAYER_FAILED', this.transactionId, 'method: initAuthenticationAppDisplayer PaymentAppFormView');
            throw error;
        }
    }
    initPayButton() {
        try {
            var me = this;
            me.payButton = new PayAppButtonView({
                processorFeatures: this.processorFeatures,
                mode: this.mode,
                // version: this.version,
                maxWait: this.maxWait,
                timerAgora: this.timerAgora,
                transactionId: this.transactionId,
                paymentForm: me,
                identifierOrder: this.identifierOrder,
                listeners: {
                    response: function (responseData, paymentMethod) {
                        try {
                            TrackerHelper.trackEventVariable('SUCCESS', 'PAY_BUTTON_RESPONSE_RECEIVED', me.transactionId, 'method: initPayButton', { 
                                responseData: responseData, 
                                paymentMethod: paymentMethod,
                                mode: me.mode,
                                responseDataType: typeof responseData,
                                responseDataKeys: responseData ? Object.keys(responseData) : null
                            });
                            
                            var messageType = 'error';
                            var messageText = responseData.message.text;
                            // var messageTransaction={};
                            if (responseData.success) {
                                // messageText = responseData.result.message
                                messageText = responseData.result && responseData.result.message ? responseData.result.message : responseData.data.message;
                                // if (responseData.result && responseData.result.accepted) {
                                if (responseData.result && responseData.result.accepted) {
                                    messageType = 'success';
                                }
                                else if (responseData.result && !responseData.result.accepted) {
                                    messageType = 'warning';
                                }
                            }
                            
                            try {
                                me.responseDisplayer.setPaymentMethod(paymentMethod);
                                me.responseDisplayer.show(messageType, messageText, me.transaction, responseData);
                            } catch (error) {
                                console.error('❌ Error mostrando response displayer:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DISPLAYER_SHOW_FAILED', me.transactionId, 'method: initPayButton PaymentAppFormView');
                                throw error;
                            }
                            
                            if (me.mode == 'ONLY_AUTH') {
                                try {
                                    // Lanzar evento resultado autorizacion
                                    const event = new CustomEvent('EPAGO_RESULT', { 'detail': responseData });
                                    //window.dispatchEvent(event);
                                    var toPropagate = {
                                        type: event.type,
                                        data: event.detail
                                    };
                                    if (window.Mobile) {
                                        console.log('ANDROID Notificando Mobile', toPropagate);
                                        window.Mobile.mobileListener(JSON.stringify(toPropagate));
                                    }
                                    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.mobileListener) {
                                        console.log('iOS Notificando Mobile', toPropagate);
                                        window.webkit.messageHandlers.mobileListener.postMessage(JSON.stringify(toPropagate));
                                    }
                                    TrackerHelper.trackEventVariable('SUCCESS', 'MOBILE_NOTIFICATION_SENT', me.transactionId, 'method: initPayButton PaymentAppFormView');
                                } catch (error) {
                                    console.error('❌ Error enviando notificación mobile:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'MOBILE_NOTIFICATION_FAILED', me.transactionId, 'method: initPayButton PaymentAppFormView');
                                    throw error;
                                }
                            } else {
                                try {
                                    // Llamar listener y pasar resultado autorizacion
                                    let responseListener = {};
                                    responseListener['success'] = responseData['success'];
                                    responseListener['message'] = {
                                        'code': responseData['message']['text'],
                                        'text': responseData['message']['text']
                                    }
                                    if (responseData['success']) {
                                        responseListener['data'] = {
                                            'order': me.transaction.order,
                                            'payment': responseData['payment'],
                                            'result': responseData['result']
                                        }
                                        responseListener['data']['order']['uniqueIdentifier'] = responseData['order']['uniqueIdentifier'];
                                        responseListener['data']['order']['entity'] = responseData['order']['entity'];
                                    }
                                    else {
                                        responseListener['message']['code'] = responseData['data']['code'] ? responseData['data']['code'] : responseData['message']['code'];
                                        responseListener['message']['text'] = responseData['data']['message'] ? responseData['data']['message'] : responseData['message']['text'];
                                        responseListener['data'] = responseData['data'];
                                    }

                                    if (me.listeners.afterPay && typeof me.listeners.afterPay === 'function') {
                                        me.listeners.afterPay(responseListener);
                                        TrackerHelper.trackEvent('AFTERPAY_INVOKED', null, {from: 'response', type: 'APP', responseListener: JSON.stringify(responseListener)});
                                        TrackerHelper.trackEventVariable('SUCCESS', 'AFTERPAY_LISTENER_CALLED', me.transactionId, 'method: initPayButton PaymentAppFormView', { 
                                            responseListener: responseListener,
                                            responseData: responseData
                                        });
                                    }
                                } catch (error) {
                                    console.error('❌ Error procesando response listener:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_LISTENER_PROCESSING_FAILED', me.transactionId, 'method: initPayButton PaymentAppFormView');
                                    throw error;
                                }
                            }
                        } catch (error) {
                            console.error('❌ Error en callback response de initPayButton:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'PAY_BUTTON_RESPONSE_CALLBACK_ERROR', me.transactionId, 'method: initPayButton PaymentAppFormView', { 
                                responseData: responseData, 
                                paymentMethod: paymentMethod,
                                error: error.message || error
                            });
                            throw error;
                        }
                    },
                    authenticate: function (authenticationData) {
                        try {
                            me.authenticationDisplayer.authenticate(authenticationData);
                            TrackerHelper.trackEventVariable('SUCCESS', 'AUTHENTICATION_STARTED', me.transactionId, 'method: initPayButton PaymentAppFormView');
                        } catch (error) {
                            console.error('❌ Error iniciando autenticación:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'AUTHENTICATION_START_FAILED', me.transactionId, 'method: initPayButton PaymentAppFormView');
                            throw error;
                        }
                    },
                    showChallenge: function () {
                        try {
                            me.authenticationDisplayer.showChallenge();
                            TrackerHelper.trackEventVariable('SUCCESS', 'CHALLENGE_SHOWN', me.transactionId, 'method: initPayButton PaymentAppFormView');
                        } catch (error) {
                            console.error('❌ Error mostrando challenge:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'CHALLENGE_SHOW_FAILED', me.transactionId, 'method: initPayButton PaymentAppFormView');
                            throw error;
                        }
                    },
                    clearChallenge: function () {
                        try {
                            me.authenticationDisplayer.clearChallenge();
                        } catch (error) {
                            console.error('❌ Error limpiando challenge:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'CHALLENGE_CLEAR_FAILED', me.transactionId, 'method: initPayButton PaymentAppFormView');
                            throw error;
                        }
                    },
                }
            });
        } catch (error) {
            console.error('❌ Error crítico en initPayButton:', error);
            TrackerHelper.trackEventVariable('ERROR', 'INIT_PAY_BUTTON_FAILED', this.transactionId, 'method: initPayButton PaymentAppFormView');
            throw error;
        }
    }
    validateField(fieldAttrName) {
        var isValid = true;
        var fieldItem = this.fields[fieldAttrName];
        if (fieldItem && fieldItem.validate) {
            var isFieldValid = fieldItem.validate();
            if (isValid && !isFieldValid) {
                isValid = false;
            }
        }
        this.fields[fieldAttrName].getErrorDisplayer().setMessage(this.errors[fieldAttrName] ? true : false, this.errors[fieldAttrName]);
        return isValid;
    }
    validate() {
        var isValid = true;
        for (var fieldAttrName in this.fields) {
            isValid = this.validateField(fieldAttrName) && isValid;
        }
        return isValid;
    }
    getPaymentType() {
        var me = this,
            fields = me.fields,
            documentType = fields.documentType.getRawValue(),
            documentNumber = fields.documentNumber.getRawValue(),
            cellphoneNumber = fields.cellphoneNumber.getRawValue();
        var payment = new PaymentPaymentType({
            "paymentMethod": this.processors[0].token,
            "cardholder": {
                "document": {
                    "type": documentType,
                    "number": documentNumber,
                },
                "phone": cellphoneNumber
            }
        })
        return payment;
    }
    setAmountText(amountText) {
        this.amountText = amountText;
        this.payButton.setButtonAmountText(this.amountText);
    }
    setProcessorPartner(processorPartner) {
        this.payButton.setProcessorPartner(processorPartner);
    }
    setProcessors(processors) {
        this.processors = processors;
        this.payButton.setProcessors(processors);
    }
    triggerPay() {
        try {
            if (!this.payButton || typeof this.payButton.triggerPay !== 'function') {
                throw new Error('El botón de pago no está listo.');
            }
            this.payButton.triggerPay();
            TrackerHelper.trackEventVariable('SUCCESS', 'TRIGGER_PAY_APP_CALLED', this.transactionId, 'method: triggerPay PaymentAppFormView');
        } catch (error) {
            console.error('❌ Error en triggerPay PaymentAppFormView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'TRIGGER_PAY_APP_FAILED', this.transactionId, 'method: triggerPay PaymentAppFormView');
            throw error;
        }
    }
}

const DEFAULT_CONFIG = {
    selectors: {
        paymentWrapper: '[epago-identifier=payment-wrapper]',
    }
}