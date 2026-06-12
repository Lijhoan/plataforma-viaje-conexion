import FormPanelTemplateAPP from '../../template/FormPanelTemplate_APP.html';
import FormPanelTemplateCARD from '../../template/FormPanelTemplate_CARD.html';
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import LocaleService from "../../locale/LocaleService";
import LoadingMaskSnippet from "../../snippet/LoadingMaskSnippet";
import ResponseDisplayerView from "../displayer/ResponseDisplayerView";
import ModalLayerSnippet from "../../snippet/ModalLayerSnippet";
import PaymentMethodsDisplayerView from "../displayer/PaymentMethodsDisplayerView";
import PayMethodButtonView from "../button/PayMethodButtonView";
import PaymentAppFormView from './PaymentAppFormView';
import PaymentCardFormView from './PaymentCardFormView';
import TrackerHelper from '../../helpers/TrackerHelper';

export default class PaymentMethodFormView {
    constructor(config) {
        try {
            this.processors = config.processors;
            this.processorFeatures = config.processorFeatures;
            this.mode = config.mode;
            this.transactionId = config.transactionId;
            this.coreVersion = config.coreVersion;
            this.threedsVersion = config.threedsVersion;
            this.visualConfig = config.visualConfig;
            this.divideloConfig = config.divideloConfig;
            this.maxWait = config.maxWait,
            this.identifierOrder = config.identifierOrder;
            
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CONFIG_MIX_FAILED', this.transactionId, 'method: constructor PaymentMethodFormView');
                throw error;
            }
            
            try {
                this.localeService = config.localeService ? config.localeService : (new LocaleService());
            } catch (error) {
                console.error('❌ Error inicializando LocaleService:', error);
                TrackerHelper.trackEventVariable('ERROR', 'LOCALE_SERVICE_INIT_FAILED', this.transactionId, 'method: constructor PaymentMethodFormView');
                throw error;
            }
            
            this.transaction = config.transaction;
            this.installments = config.installments;
            
            try {
                this.currencyCode = this.transaction.order.currency.code;
                this.currencySymbol = this.transaction.order.currency.symbol;
                this.amount = (Math.round(this.transaction.order.amount * 100) / 100).toFixed(2);
            } catch (error) {
                console.error('❌ Error procesando currency y amount:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CURRENCY_AND_AMOUNT_PROCESSING_FAILED', this.transactionId, 'method: constructor PaymentMethodFormView');
                throw error;
            }
            
            this.authenticator = config.authenticator;
            this.formElement = config.el;
            this.listeners = config.listeners;
            this.authenticationClosed = false;
            
            try {
                this.wrapper = DOMHelper.querySingleElement(this.formElement, this.config.selectors.paymentWrapper);
            } catch (error) {
                console.error('❌ Error encontrando wrapper element:', error);
                TrackerHelper.trackEventVariable('ERROR', 'WRAPPER_ELEMENT_NOT_FOUND', this.transactionId, 'method: constructor PaymentMethodFormView');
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
                });
            } catch (error) {
                console.error('❌ Error inicializando snippets:', error);
                TrackerHelper.trackEventVariable('ERROR', 'SNIPPETS_INIT_FAILED', this.transactionId, 'method: constructor PaymentMethodFormView');
                throw error;
            }
            
            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_METHOD_FORM_VIEW_CONSTRUCTED', this.transactionId, 'method: constructor PaymentMethodFormView', { 
                mode: this.mode,
                coreVersion: this.coreVersion,
                processorsCount: this.processors ? this.processors.length : 0
            });
        } catch (error) {
            console.error('❌ Error crítico en constructor PaymentMethodFormView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHOD_FORM_VIEW_CONSTRUCTOR_FAILED', this.transactionId, 'method: constructor PaymentMethodFormView');
            throw error;
        }
    }
    getEl() {
        return this.formElement;
    }
    initializer() {
        try {
            try {
                this.initPayButton();
            } catch (error) {
                console.error('❌ Error inicializando pay button:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_BUTTON_INIT_FAILED', this.transactionId, 'method: initializer PaymentMethodFormView');
                throw error;
            }
            
            try {
                this.initResponseDisplayer();
            } catch (error) {
                console.error('❌ Error inicializando response displayer:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DISPLAYER_INIT_FAILED', this.transactionId, 'method: initializer PaymentMethodFormView');
                throw error;
            }
            
            try {
                this.initPaymentMethodDisplayer();
            } catch (error) {
                console.error('❌ Error inicializando payment method displayer:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHOD_DISPLAYER_INIT_FAILED', this.transactionId, 'method: initializer PaymentMethodFormView');
                throw error;
            }
            
            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_METHOD_FORM_VIEW_INITIALIZED', this.transactionId, 'method: initializer PaymentMethodFormView');
        } catch (error) {
            console.error('❌ Error crítico en initializer PaymentMethodFormView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHOD_FORM_VIEW_INITIALIZER_FAILED', this.transactionId, 'method: initializer PaymentMethodFormView');
            throw error;
        }
    }
    initPaymentMethodDisplayer() {
        var me = this;
        me.paymentMethodDisplayer = new PaymentMethodsDisplayerView({
            paymentForm: me
        });
        me.paymentMethodDisplayer.setProcessors(this.processors);
        me.paymentMethodDisplayer.show();
    }
    initPayButton() {
        try {
            var me = this;
            me.payButton = new PayMethodButtonView({
                processorFeatures: this.processorFeatures,
                mode: this.mode,
                coreVersion: this.coreVersion,
                threedsVersion: this.threedsVersion,
                paymentForm: me,
                identifierOrder: this.identifierOrder,
                listeners: {
                    response: function (responseData, paymentMethod) {
                        try {
                            
                            if (responseData.success) {
                                TrackerHelper.trackEventVariable('SUCCESS', 'CLICK_ON_CONTINUETOPAYMENT', me.transactionId, 'method: initPayButton');
                                
                                try {
                                    let paymentMethodResult = responseData.result.paymentMethod;
                                    let paymentMethod = me.processors.find(element => element.token == paymentMethodResult);
                                    let paymentMethods = [paymentMethod];
                                    me.processors = paymentMethods;

                                    var brands = paymentMethods[0].brands;
                                    me.transaction.settings.brands = brands;
                                    
                                    
                                    try {
                                        me.showPaymentFormView(me.formElement, brands);
                                    } catch (error) {
                                        console.error('❌ Error mostrando payment form view:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_FORM_VIEW_SHOW_FAILED', me.transactionId, 'method: initPayButton');
                                        throw error;
                                    }
                                } catch (error) {
                                    console.error('❌ Error procesando payment method:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHOD_PROCESSING_FAILED', me.transactionId, 'method: initPayButton');
                                    throw error;
                                }
                            } else {
                                TrackerHelper.trackEventVariable('ERROR', 'PAY_METHOD_BUTTON_RESPONSE_NOT_SUCCESS', me.transactionId, 'method: initPayButton', { 
                                    responseData: responseData
                                });
                            }
                        } catch (error) {
                            console.error('❌ Error en callback response de initPayButton:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'PAY_METHOD_BUTTON_RESPONSE_CALLBACK_ERROR', me.transactionId, 'method: initPayButton', { 
                                responseData: responseData, 
                                paymentMethod: paymentMethod,
                                error: error.message || error
                            });
                            throw error;
                        }
                    },
                }
            });
        } catch (error) {
            console.error('❌ Error crítico en initPayButton:', error);
            TrackerHelper.trackEventVariable('ERROR', 'INIT_PAY_BUTTON_FAILED', this.transactionId, 'method: initPayButton PaymentMethodFormView');
            throw error;
        }
    }
    initResponseDisplayer() {
        var me = this;
        me.responseDisplayer = new ResponseDisplayerView({
            paymentForm: me
        });
    }
    showPaymentFormView(containerEl, brands) {
        this.paymentMethodDisplayer.hide();
        if (brands == 'AGORAWEB') {
            var FormPanelTemplate = FormPanelTemplateAPP;
            var formPanelTemplateWithMessages = DOMHelper.parseMessages(FormPanelTemplate, this.localeService);
            var formEl = DOMHelper.createElementFromString(formPanelTemplateWithMessages);

            var formContainerEl = document.createElement('div');
            DOMHelper.appendNodes(formContainerEl, formEl);
            this.bindAppForm(formContainerEl);
            DOMHelper.appendNode(containerEl, formContainerEl);
            TrackerHelper.trackEvent('AGORAWEB_FORM_SHOWED', null, {afterMethods: true});

            var amountOnlyText = this.numberWithCommas(this.amount);
            var amountText = this.currencySymbol ? `${this.currencySymbol} ${amountOnlyText}` : `${amountOnlyText} (${this.currencyCode})`;
            this.view.setAmountText(amountText);
        }
        else {
            var FormPanelTemplate = FormPanelTemplateCARD;
            var formPanelTemplateWithMessages = DOMHelper.parseMessages(FormPanelTemplate, this.localeService);
            var formEl = DOMHelper.createElementFromString(formPanelTemplateWithMessages);

            var formContainerEl = document.createElement('div');
            DOMHelper.appendNodes(formContainerEl, formEl);
            this.bindCardForm(formContainerEl);
            DOMHelper.appendNode(containerEl, formContainerEl);
            TrackerHelper.trackEvent('PAYMENT_FORM_SHOWED', null, {afterMethods: true});

            var amountOnlyText = this.numberWithCommas(this.amount);
            var amountText = this.currencySymbol ? `${this.currencySymbol} ${amountOnlyText}` : `${amountOnlyText} (${this.currencyCode})`;
            this.view.setAmountText(amountText);
        }
    }
    showPaymentMethodError() {
        var responseData = {
            success: false,
            message: {
                code: 'ERROR.PAYMENT.CHECK-RESPONSE-CANCELED',
                text: 'ERROR.PAYMENT.CHECK-RESPONSE-CANCELED'
            },
        };
        var messageType = 'error';
        var messageText = responseData.message.text;
        this.responseDisplayer.show(messageType, messageText, null, responseData);
        // this.listeners.afterPay(responseData);
    }
    numberWithCommas(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    bindAppForm(formElement) {
        this.view = new PaymentAppFormView({
            mode: this.mode,
            transactionId: this.transactionId,
            // version: this.version,
            visualConfig: this.visualConfig,
            maxWait: this.maxWait,
            // brands: this.brands,
            el: formElement,
            transaction: this.transaction,
            authenticator: this.authenticator,
            localeService: this.localeService,
            listeners: this.listeners,
            processors: this.processors,
            processorFeatures: this.processorFeatures,
            identifierOrder: this.identifierOrder,
        });
        this.view.initializer();
    }
    bindCardForm(formElement) {
        this.view = new PaymentCardFormView({
            mode: this.mode,
            transactionId: this.transactionId,
            coreVersion: this.coreVersion,
            threedsVersion: this.threedsVersion,
            visualConfig: this.visualConfig,
            divideloConfig: this.divideloConfig,
            el: formElement,
            transaction: this.transaction,
            authenticator: this.authenticator,
            localeService: this.localeService,
            listeners: this.listeners,
            processors: this.processors,
            processorFeatures: this.processorFeatures,
            installments: this.installments,
            identifierOrder: this.identifierOrder,
        });
        this.view.initializer();
    }
}

const DEFAULT_CONFIG = {
    selectors: {
        paymentWrapper: '[epago-identifier=payment-wrapper]',
        paymentMethod: '[epago-identifier=payment-method]:checked',
    }
}