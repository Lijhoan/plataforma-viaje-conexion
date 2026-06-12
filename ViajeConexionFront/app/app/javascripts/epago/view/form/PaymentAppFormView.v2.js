import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import LocaleService from "../../locale/LocaleService.v2";
import PayAppButtonView_v2 from "../button/PayAppButtonView.v2";
import ErrorDisplayerView from "../displayer/ErrorDisplayerView";
import LoadingMaskSnippet_v2 from "../../snippet/LoadingMaskSnippet.v2";
import ResponseDisplayerView_v2 from "../displayer/ResponseDisplayerView.v2";
import PaymentPaymentType from "../../types/PaymentPaymentType";
import ModalLayerSnippet_v2 from "../../snippet/ModalLayerSnippet.v2";
import BrowserSettingsFieldView from "../field/BrowserSettingsFieldView";
import PaymentAppDisplayerView_v2 from "../displayer/PaymentAppDisplayerView.v2";
import DocumentTypeFieldView_v2 from "../field/DocumentTypeFieldView.v2";
import DocumentNumberFieldView_v2 from "../field/DocumentNumberFieldView.v2";
import CellphoneNumberFieldView from "../field/CellphoneNumberFieldView";
import StringValidator from "../../validator/StringValidator";
import AuthenticationAppDisplayerView_v2 from "../displayer/AuthenticationAppDisplayerView.v2";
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
            this.timerAgora = config.visualConfig && config.visualConfig['timer-agora'] 
                ? config.visualConfig['timer-agora'] 
                : 180000; // 3 minutos por defecto para autenticación AGORAWEB
            // this.brands = config.brands;
            
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CONFIG_MIX_FAILED_V2', this.transactionId, 'method: constructor PaymentAppFormView.v2',{
                    error: error.message || error
                });
                throw error;
            }
            
            try {
                this.localeService = config.localeService ? config.localeService : (new LocaleService());
            } catch (error) {
                console.error('❌ Error inicializando LocaleService v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'LOCALE_SERVICE_INIT_FAILED_V2', this.transactionId, 'method: constructor PaymentAppFormView.v2',{
                    error: error.message || error
                });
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
                console.error('❌ Error encontrando wrapper element v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'WRAPPER_ELEMENT_NOT_FOUND_V2', this.transactionId, 'method: constructor PaymentAppFormView.v2',{
                    error: error.message || error
                });
                throw error;
            }
            
            this.fields = {};
            this.errors = {};
            
            try {
                this.loadingMask = new LoadingMaskSnippet_v2({
                    container: this.wrapper
                });
                this.loadingMaskFull = new LoadingMaskSnippet_v2({
                    container: document.body
                });
                this.modalLayer = new ModalLayerSnippet_v2({
                    container: document.body
                });
            } catch (error) {
                console.error('❌ Error inicializando snippets v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'SNIPPETS_INIT_FAILED_V2', this.transactionId, 'method: constructor PaymentAppFormView.v2',{
                    error: error.message || error
                });
                throw error;
            }
            
            this.payDirect = config.payDirect;
            this.hidePayButton = config.hidePayButton === true;
        } catch (error) {
            console.error('❌ Error crítico en constructor PaymentAppFormView v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_FORM_VIEW_V2_CONSTRUCTOR_FAILED', this.transactionId, 'method: constructor PaymentAppFormView.v2',{
                error: error.message || error
            });
            throw error;
        }
    }
    getEl() {
        return this.formElement;
    }
    initializer() {
        try {
            if (this.payDirect) {
                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_DIRECT_MODE_DETECTED', this.transactionId, 'method: initializer PaymentAppFormView.v2');
                
                if (this.mode == 'STANDAR' || this.mode == 'CAPTURE') {
                    if (this.mode == 'CAPTURE') {
                        try {
                            this.initBrowserSettingsField();
                        } catch (error) {
                            console.error('❌ Error inicializando browser settings field v2:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'BROWSER_SETTINGS_FIELD_INIT_FAILED_V2', this.transactionId, 'method: initializer PaymentAppFormView.v2');
                            throw error;
                        }
                    }
                }
                
                try {
                    this.initPayButton();
                } catch (error) {
                    console.error('❌ Error inicializando pay button v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_BUTTON_INIT_FAILED_V2', this.transactionId, 'method: initializer PaymentAppFormView.v2');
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
                    this.initAuthenticationAppDisplayer();
                } catch (error) {
                    console.error('❌ Error inicializando authentication app displayer v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AUTHENTICATION_APP_DISPLAYER_INIT_FAILED_V2', this.transactionId, 'method: initializer PaymentAppFormView.v2',{
                        error: error.message || error
                    });
                    throw error;
                }
                
                try {
                    this.payButton.onPayDirect();
                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_BUTTON_ONPAY_DIRECT_CALLED', this.transactionId, 'method: initializer PaymentAppFormView.v2');
                } catch (error) {
                    console.error('❌ Error llamando onPayDirect:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_BUTTON_ONPAY_DIRECT_FAILED', this.transactionId, 'method: initializer PaymentAppFormView.v2',{
                        error: error.message || error
                    });
                    throw error;
                }
            }
            else {
                TrackerHelper.trackEventVariable('SUCCESS', 'NORMAL_MODE_DETECTED', this.transactionId, 'method: initializer PaymentAppFormView.v2');
                
                if (this.mode == 'STANDAR' || this.mode == 'CAPTURE') {
                    try {
                        this.initDocumentTypeField();
                        this.initDocumentNumberField();
                        this.initCellphoneNumberField();
                    } catch (error) {
                        console.error('❌ Error inicializando campos de documento v2:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'DOCUMENT_FIELDS_INIT_FAILED_V2', this.transactionId, 'method: initializer PaymentAppFormView.v2',{
                            error: error.message || error
                        });
                        throw error;
                    }
                    
                    if (this.mode == 'CAPTURE') {
                        try {
                            this.initBrowserSettingsField();
                        } catch (error) {
                            console.error('❌ Error inicializando browser settings field v2:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'BROWSER_SETTINGS_FIELD_INIT_FAILED_V2', this.transactionId, 'method: initializer PaymentAppFormView.v2',{
                                error: error.message || error
                            });
                            throw error;
                        }
                    }
                }
                
                try {
                    this.initPayButton();
                    if (this.hidePayButton) {
                        var sectionEl = DOMHelper.querySingleElement(this.getEl(), '[epago-container="section-card-button"]');
                        if (sectionEl) {
                            sectionEl.style.display = 'none';
                        }
                        if (this.wrapper) {
                            DOMHelper.addClass(this.wrapper, 'hide-pay-button');
                        }
                    }
                    this.initErrorDisplayer();
                    this.initResponseDisplayer();
                    this.initPaymentAppDisplayer();
                    this.initAuthenticationAppDisplayer();
                } catch (error) {
                    console.error('❌ Error inicializando displayers v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'DISPLAYERS_INIT_FAILED_V2', this.transactionId, 'method: initializer PaymentAppFormView.v2',{
                        error: error.message || error
                    });
                    throw error;
                }
            }
            
        } catch (error) {
            console.error('❌ Error crítico en initializer PaymentAppFormView v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_FORM_VIEW_V2_INITIALIZER_FAILED', this.transactionId, 'method: initializer PaymentAppFormView.v2',{
                error: error.message || error
            });
            throw error;
        }
    }
    initDocumentTypeField() {
        var me = this;
        this.fields.documentType = new DocumentTypeFieldView_v2({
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
        this.fields.documentNumber = new DocumentNumberFieldView_v2({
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
        me.responseDisplayer = new ResponseDisplayerView_v2({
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
        me.paymentAppDisplayer = new PaymentAppDisplayerView_v2({
            paymentForm: me
        });
        me.paymentAppDisplayer.show();
    }
    initAuthenticationAppDisplayer() {
        var me = this;
        me.authenticationDisplayer = new AuthenticationAppDisplayerView_v2({
            paymentForm: me,
            transactionId: me.transactionId,
            listeners: {
                doCloseAuthentication: function () {
                    // console.log('Quita frame y lo que falte');
                    // me.modalLayer.hide();
                    if (me.modalLayer.visible || me.loadingMaskFull.visible) {
                        if (me.modalLayer.visible) {
                            me.modalLayer.hide();
                        }
                        if (me.loadingMaskFull.visible) {
                            me.loadingMaskFull.hide();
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
                    if (!me.payDirect) {
                        me.responseDisplayer.show(messageType, messageText, null, responseData);
                    }
                    me.listeners.afterPay(responseData);
                }
            }
        });
    }
    initPayButton() {
        var me = this;
        me.payButton = new PayAppButtonView_v2({
            processorFeatures: this.processorFeatures,
            mode: this.mode,
            // version: this.version,
            maxWait: this.maxWait,
            timerAgora: this.timerAgora,
            payDirect: this.payDirect,
            paymentForm: me,
            identifierOrder: this.identifierOrder,
            listeners: {
                response: function (responseData, paymentMethod) {
                    var messageType = 'error';
                    var messageText = responseData.message.text;
                    if (responseData.success) {
                        // messageText = responseData.result && responseData.result.message ? responseData.result.message : responseData.data.message;
                        messageText = responseData.result?.message ? responseData.result.message : responseData.data.message;
                        if (responseData.result && responseData.result.accepted) {
                            messageType = 'success';
                        }
                        else if (responseData.result && !responseData.result.accepted) {
                            messageType = 'warning';
                        }
                    }
                    console.log('responseData', responseData);
                    if (!me.payDirect) {
                        me.responseDisplayer.setPaymentMethod(paymentMethod);
                        me.responseDisplayer.show(messageType, messageText, me.transaction, responseData);
                    }
                    if (me.mode == 'ONLY_AUTH') {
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
                            // me.listeners.afterPay(responseData);
                            me.listeners.afterPay(responseListener);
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
        if (this.payDirect) {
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
        }
        else {
            for (var fieldAttrName in this.fields) {
                isValid = this.validateField(fieldAttrName) && isValid;
            }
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
        try {
            var me = this;
            
            // Validar que processors existe y tiene al menos un elemento
            if (!me.processors || !Array.isArray(me.processors) || me.processors.length === 0) {
                const error = new Error('No hay processors válidos disponibles para obtener el tipo de pago de app');
                console.error('❌ Error en getPaymentType PaymentAppFormView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'GET_PAYMENT_TYPE_NO_PROCESSORS_APP_V2', this.transactionId, 'method: getPaymentType PaymentAppFormView.v2', {
                    hasProcessors: !!me.processors,
                    processorsLength: me.processors ? me.processors.length : 0
                });
                throw error;
            }
            
            // Validar que el primer processor tiene token
            if (!me.processors[0] || !me.processors[0].token) {
                const error = new Error('El processor no tiene un token válido para payment app');
                console.error('❌ Error en getPaymentType PaymentAppFormView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'GET_PAYMENT_TYPE_NO_TOKEN_APP_V2', this.transactionId, 'method: getPaymentType PaymentAppFormView.v2', {
                    hasFirstProcessor: !!me.processors[0],
                    hasToken: me.processors[0] ? !!me.processors[0].token : false
                });
                throw error;
            }
            
            var paymentMethod = me.processors[0].token,
                documentType = this.payDirect ? me.transaction.payment.cardholder.document.type : me.fields.documentType.getRawValue(),
                documentNumber = this.payDirect ? me.transaction.payment.cardholder.document.number : me.fields.documentNumber.getRawValue(),
                phone = this.payDirect ? me.transaction.payment.cardholder.phone : me.fields.cellphoneNumber.getRawValue();

            var payment = new PaymentPaymentType({
                "paymentMethod": paymentMethod,
                "cardholder": {
                    "document": {
                        "type": documentType,
                        "number": documentNumber,
                    },
                    "phone": phone
                }
            })
            return payment;
        } catch (error) {
            console.error('❌ Error crítico en getPaymentType PaymentAppFormView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'GET_PAYMENT_TYPE_FAILED_APP_V2', this.transactionId, 'method: getPaymentType PaymentAppFormView.v2', {
                error: error.message || error
            });
            throw error;
        }
    }
    setPayButtonText(payButtonText) {
        this.payButton.setPayButtonText(payButtonText);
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
            TrackerHelper.trackEventVariable('SUCCESS', 'TRIGGER_PAY_APP_CALLED', this.transactionId, 'method: triggerPay PaymentAppFormView.v2');
        } catch (error) {
            console.error('❌ Error en triggerPay PaymentAppFormView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'TRIGGER_PAY_APP_FAILED', this.transactionId, 'method: triggerPay PaymentAppFormView.v2');
            throw error;
        }
    }
}

const DEFAULT_CONFIG = {
    selectors: {
        paymentWrapper: '[epago-identifier=payment-wrapper]',
    }
}