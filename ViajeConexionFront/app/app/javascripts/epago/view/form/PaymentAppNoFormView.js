import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import LocaleService from "../../locale/LocaleService";
import LoadingMaskSnippet from "../../snippet/LoadingMaskSnippet";
import LoadingMaskSnippet_v2 from "../../snippet/LoadingMaskSnippet.v2";
import PaymentPaymentType from "../../types/PaymentPaymentType";
import ModalLayerSnippet from "../../snippet/ModalLayerSnippet";
import ModalLayerSnippet_v2 from "../../snippet/ModalLayerSnippet.v2";
import BrowserSettingsFieldView from "../field/BrowserSettingsFieldView";
import ErrorHelper from "../../helpers/ErrorHelper";
import PayAppButtonNoFormView from "../button/PayAppButtonNoFormView";
import StringValidator from "../../validator/StringValidator";
import AuthenticationAppDisplayerView from "../displayer/AuthenticationAppDisplayerView";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class PaymentAppNoFormView {
    constructor(config) {
        try {
            this.processors = config.processors;
            this.processorFeatures = config.processorFeatures;
            this.mode = config.mode;
            this.transactionId = config.transactionId;
            this.visualConfig = config.visualConfig;
            this.maxWait = config.maxWait;
            this.identifierOrder = config.identifierOrder;
            
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
                TrackerHelper.trackEventVariable('SUCCESS', 'CONFIG_MIXED', this.transactionId, 'method: constructor PaymentAppNoFormView');
            } catch (error) {
                console.error('❌ Error mezclando configuración:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CONFIG_MIX_FAILED', this.transactionId, 'method: constructor PaymentAppNoFormView');
                throw error;
            }
            
            try {
                this.localeService = config.localeService ? config.localeService : (new LocaleService());
            } catch (error) {
                console.error('❌ Error inicializando LocaleService:', error);
                TrackerHelper.trackEventVariable('ERROR', 'LOCALE_SERVICE_INIT_FAILED', this.transactionId, 'method: constructor PaymentAppNoFormView');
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
                TrackerHelper.trackEventVariable('ERROR', 'WRAPPER_ELEMENT_NOT_FOUND', this.transactionId, 'method: constructor PaymentAppNoFormView');
                throw error;
            }
            
            this.fields = {};
            this.errors = {};
            
            try {
                this.loadingMask = (this.config?.designVersion === 'v2') ? new LoadingMaskSnippet_v2({container: this.wrapper}) : new LoadingMaskSnippet({container: this.wrapper});
                this.loadingMaskFull = (this.config?.designVersion === 'v2') ? new LoadingMaskSnippet_v2({container: document.body}) : new LoadingMaskSnippet({container: document.body});
                this.modalLayer = (this.config?.designVersion === 'v2') ? new ModalLayerSnippet_v2({container: document.body}) : new ModalLayerSnippet({container: document.body});
            } catch (error) {
                console.error('❌ Error inicializando snippets:', error);
                TrackerHelper.trackEventVariable('ERROR', 'SNIPPETS_INIT_FAILED', this.transactionId, 'method: constructor PaymentAppNoFormView');
                throw error;
            }
            
        } catch (error) {
            console.error('❌ Error crítico en constructor PaymentAppNoFormView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_NO_FORM_VIEW_CONSTRUCTOR_FAILED', this.transactionId, 'method: constructor PaymentAppNoFormView');
            throw error;
        }
    }
    getEl() {
        return this.formElement;
    }
    initializer() {
        try {
            if (this.mode == 'STANDAR' || this.mode == 'CAPTURE') {
                if (this.mode == 'CAPTURE') {
                    try {
                        this.initBrowserSettingsField();
                    } catch (error) {
                        console.error('❌ Error inicializando browser settings field:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'BROWSER_SETTINGS_FIELD_INIT_FAILED', this.transactionId, 'method: initializer PaymentAppNoFormView');
                        throw error;
                    }
                }
            }
            
            try {
                this.initPayButton();
            } catch (error) {
                console.error('❌ Error inicializando pay button:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_BUTTON_INIT_FAILED', this.transactionId, 'method: initializer PaymentAppNoFormView');
                throw error;
            }
            
            try {
                this.initAuthenticationAppDisplayer();
            } catch (error) {
                console.error('❌ Error inicializando authentication app displayer:', error);
                TrackerHelper.trackEventVariable('ERROR', 'AUTHENTICATION_APP_DISPLAYER_INIT_FAILED', this.transactionId, 'method: initializer PaymentAppNoFormView');
                throw error;
            }
            
            try {
                this.payButton.onPay();
                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_BUTTON_ONPAY_CALLED', this.transactionId, 'method: initializer PaymentAppNoFormView');
            } catch (error) {
                console.error('❌ Error llamando onPay:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_BUTTON_ONPAY_FAILED', this.transactionId, 'method: initializer PaymentAppNoFormView');
                throw error;
            }
            
            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_APP_NO_FORM_VIEW_INITIALIZED', this.transactionId, 'method: initializer PaymentAppNoFormView');
        } catch (error) {
            console.error('❌ Error crítico en initializer PaymentAppNoFormView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_NO_FORM_VIEW_INITIALIZER_FAILED', this.transactionId, 'method: initializer PaymentAppNoFormView');
            throw error;
        }
    }
    initBrowserSettingsField() {
        var me = this;
        me.fields.browserSettings = new BrowserSettingsFieldView({
            paymentForm: this,
        });
    }
    initAuthenticationAppDisplayer() {
        try {
            var me = this;
            me.authenticationDisplayer = new AuthenticationAppDisplayerView({
                paymentForm: me,
                transactionId: me.transactionId,
                listeners: {
                    doCloseAuthentication: function () {
                        try {
                            TrackerHelper.trackEventVariable('ERROR', 'AUTHENTICATION_CLOSED_BY_USER_NO_FORM', me.transactionId, 'method: initAuthenticationAppDisplayer');
                            
                            if (me.modalLayer.visible || me.loadingMaskFull.visible) {
                                try {
                                    if (me.modalLayer.visible) {
                                        me.modalLayer.hide();
                                    }
                                    if (me.loadingMaskFull.visible) {
                                        me.loadingMaskFull.hide();
                                    }
                                    TrackerHelper.trackEventVariable('SUCCESS', 'MODAL_AND_LOADING_HIDDEN_NO_FORM', me.transactionId, 'method: initAuthenticationAppDisplayer');
                                } catch (error) {
                                    console.error('❌ Error ocultando modal y loading:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'MODAL_AND_LOADING_HIDE_FAILED_NO_FORM', me.transactionId, 'method: initAuthenticationAppDisplayer');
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
                            
                            if (me.listeners.afterPay && typeof me.listeners.afterPay === 'function') {
                                try {
                                    me.listeners.afterPay(responseData);
                                    TrackerHelper.trackEvent('AFTERPAY_INVOKED', null, {from: 'doCloseAuthentication', type: 'APPWITHOUTFORM', responseListener: JSON.stringify(responseData)});
                                    TrackerHelper.trackEventVariable('SUCCESS', 'AFTERPAY_CANCELED_CALLED_NO_FORM', me.transactionId, 'method: initAuthenticationAppDisplayer', { 
                                        responseData: responseData
                                    });
                                } catch (error) {
                                    console.error('❌ Error llamando afterPay para cancelación:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'AFTERPAY_CANCELED_FAILED_NO_FORM', me.transactionId, 'method: initAuthenticationAppDisplayer');
                                    throw error;
                                }
                            }
                        } catch (error) {
                            console.error('❌ Error en doCloseAuthentication:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'DO_CLOSE_AUTHENTICATION_ERROR_NO_FORM', me.transactionId, 'method: initAuthenticationAppDisplayer');
                            throw error;
                        }
                    }
                }
            });
        } catch (error) {
            console.error('❌ Error crítico en initAuthenticationAppDisplayer:', error);
            TrackerHelper.trackEventVariable('ERROR', 'INIT_AUTHENTICATION_APP_DISPLAYER_FAILED_NO_FORM', this.transactionId, 'method: initAuthenticationAppDisplayer PaymentAppNoFormView');
            throw error;
        }
    }
    initPayButton() {
        var me = this;
        me.payButton = new PayAppButtonNoFormView({
            processorFeatures: this.processorFeatures,
            mode: this.mode,
            transactionId: this.transactionId,
            // version: this.version,
            maxWait: this.maxWait,
            paymentForm: me,
            identifierOrder: this.identifierOrder,
            listeners: {
                response: function (responseData, paymentMethod) {
                    var messageType = 'error';
                    var messageText = responseData.message.text;
                    if (responseData.success) {
                        messageText = responseData.result && responseData.result.message ? responseData.result.message : responseData.data.message;
                        if (responseData.result && responseData.result.accepted) {
                            messageType = 'success';
                        } else {
                            messageType = 'warning';
                        }
                    }
                    if (me.mode == 'ONLY_AUTH') {
                        // Lanzar evento resultado autorizacion
                        const event = new CustomEvent('EPAGO_RESULT', { 'detail': responseData });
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
                    } else {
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
                            TrackerHelper.trackEvent('AFTERPAY_INVOKED', null, {from: 'response', type: 'APPWITHOUTFORM', responseListener: JSON.stringify(responseListener)});
                        }
                    }
                },
                authenticate: function (authenticationData) {
                    me.authenticationDisplayer.authenticate(authenticationData);
                },
                showChallenge: function () {
                    me.authenticationDisplayer.showChallenge();
                },
                clearChallenge: function () {
                    me.authenticationDisplayer.clearChallenge();
                },
            }
        });
    }
    validate() {
        var isValid = true;
        if (!this.validatePaymentMethod()) {
            throw ErrorHelper.getErrorMessage('FORM.INPUTS.VALIDATOR.PAYMENTMETHOD.ERROR');
        }
        if (!this.validateDocumentType()) {
            throw ErrorHelper.getErrorMessage('FORM.INPUTS.VALIDATOR.DOCUMENTTYPE.ERROR');
        }
        if (!this.validateDocumentNumber()) {
            throw ErrorHelper.getErrorMessage('FORM.INPUTS.VALIDATOR.DOCUMENTNUMBER.ERROR');
        }
        if (!this.validatePhoneNumber()) {
            throw ErrorHelper.getErrorMessage('FORM.INPUTS.VALIDATOR.PHONETNUMBER.ERROR');
        }
        return isValid;
    }
    validatePaymentMethod() {
        var me = this,
            isValid = true,
            paymentMethod = me.transaction && me.transaction.payment && me.transaction.payment.paymentMethod && me.transaction.payment.paymentMethod ? me.transaction.payment.paymentMethod : null;
        isValid = paymentMethod && paymentMethod == 'AGORAWEB' && isValid;
        return isValid;
    }
    validateDocumentType() {
        var me = this,
            isValid = true,
            documentType = me.transaction && me.transaction.payment && me.transaction.payment.cardholder && me.transaction.payment.cardholder.document && me.transaction.payment.cardholder.document.type ? me.transaction.payment.cardholder.document.type : null;
        isValid = documentType && ['DNI', 'CE'].includes(documentType) && isValid;
        return isValid;
    }
    validateDocumentNumber() {
        var me = this,
            isValid = true,
            documentNumber = me.transaction && me.transaction.payment && me.transaction.payment.cardholder && me.transaction.payment.cardholder.document && me.transaction.payment.cardholder.document.number ? me.transaction.payment.cardholder.document.number : null,
            symbol = me.transaction.payment.cardholder.document.type == 'DNI' ? '=' : 'lte',
            maxLength = me.transaction.payment.cardholder.document.type == 'DNI' ? 8 : 12,
            regNumber = /^\d+$/;
        isValid = documentNumber && !StringValidator.isEmpty(documentNumber) && this.validateLength(documentNumber, symbol, maxLength) && this.validateFormat(documentNumber, regNumber) && isValid;
        return isValid;
    }
    validatePhoneNumber() {
        var me = this,
            isValid = true,
            phone = me.transaction && me.transaction.payment && me.transaction.payment.cardholder && me.transaction.payment.cardholder.phone ? me.transaction.payment.cardholder.phone : null,
            symbol = '=',
            maxLength = 9,
            regNumber = /^\d+$/;
        isValid = phone && !StringValidator.isEmpty(phone) && this.validateLength(phone, symbol, maxLength) && this.validateFormat(phone, regNumber) && isValid;
        return isValid;
    }
    validateLength(value, symbol, maxLength) {
        switch (symbol) {
            case '=':
                return value.length == maxLength;
            case 'lte':
                return value.length <= maxLength;
            default:
                return false;
        }
    }
    validateFormat(value, regNumber) {
        if (regNumber.test(value)) {
            return true;
        }
        return false;
    }
    getPaymentType() {
        var me = this,
            documentType = me.transaction.payment.cardholder.document.type,
            documentNumber = me.transaction.payment.cardholder.document.number,
            cellphoneNumber = me.transaction.payment.cardholder.phone;
        var payment = new PaymentPaymentType({
            "paymentMethod": me.transaction.payment.paymentMethod,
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
}

const DEFAULT_CONFIG = {
    selectors: {
        paymentWrapper: '[epago-identifier=payment-wrapper]',
    }
}