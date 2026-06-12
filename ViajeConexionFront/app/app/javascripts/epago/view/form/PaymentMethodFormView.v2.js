import FormPanelTemplateAPP from '../../template/FormPanelTemplate_APP_V2.html';
import FormPanelTemplateCARD from '../../template/FormPanelTemplate_CARD_V2.html';
import FormPanelTemplateCARDVALIDATEFLUTTER from '../../template/FormPanelTemplate_CARD_VALIDATE_FLUTTER.html';
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import LocaleService from "../../locale/LocaleService.v2";
import CardNumberFieldView from "../field/CardNumberFieldView";
import ExpirationDateFieldView_v2 from "../field/ExpirationDateFieldView.v2";
import SecurityCodeFieldView_v2 from "../field/SecurityCodeFieldView.v2";
import CardholderNameFieldView_v2 from "../field/CardholderNameFieldView.v2";
import PayAppButtonView_v2 from "../button/PayAppButtonView.v2";
import CardDisplayerView from "../displayer/CardDisplayerView";
import ErrorDisplayerView from "../displayer/ErrorDisplayerView";
import LoadingMaskSnippet_v2 from "../../snippet/LoadingMaskSnippet.v2";
import ResponseDisplayerView_v2 from "../displayer/ResponseDisplayerView.v2";
import PaymentPaymentType from "../../types/PaymentPaymentType";
import AuthenticationDisplayerView from "../displayer/AuthenticationDisplayerView";
import ModalLayerSnippet_v2 from "../../snippet/ModalLayerSnippet.v2";
import BrowserSettingsFieldView from "../field/BrowserSettingsFieldView";
import PaymentCardDisplayerView_v2 from "../displayer/PaymentCardDisplayerView.v2";
import PaymentMethodsDisplayerView_v2 from "../displayer/PaymentMethodsDisplayerView.v2";
import PaymentBankDisplayerView from "../displayer/PaymentBankDisplayerView";
import PaymentPaymentBankType from "../../types/PaymentPaymentBankType";
import PaymentExpirationType from "../../types/PaymentExpirationType";
import ErrorHelper from "../../helpers/ErrorHelper";
import PaymentAppDisplayerView_v2 from "../displayer/PaymentAppDisplayerView.v2";
import DocumentTypeFieldView_v2 from "../field/DocumentTypeFieldView.v2";
import DocumentNumberFieldView_v2 from "../field/DocumentNumberFieldView.v2";
import CellphoneNumberFieldView from "../field/CellphoneNumberFieldView";
import ErrorDisplayerFieldView from "../displayer/ErrorDisplayerFieldView";
import PayMethodButtonView from "../button/PayMethodButtonView";
import PaymentAppFormView_v2 from './PaymentAppFormView.v2';
import PaymentCardFormView_v2 from './PaymentCardFormView.v2';
import PaymentCardFormView_ValidateFlutter_v2 from './PaymentCardFormView_ValidateFlutter.v2';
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
            this.maxWait = config.maxWait,
            this.identifierOrder = config.identifierOrder;
            this.hashingPaymentApp = config.hashingPaymentApp;
            // this.brands = config.brands;
            
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CONFIG_MIX_FAILED_V2', this.transactionId, 'method: constructor PaymentMethodFormView.v2');
                throw error;
            }
            
            try {
                this.localeService = config.localeService ? config.localeService : (new LocaleService());
            } catch (error) {
                console.error('❌ Error inicializando LocaleService v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'LOCALE_SERVICE_INIT_FAILED_V2', this.transactionId, 'method: constructor PaymentMethodFormView.v2');
                throw error;
            }
            
            this.transaction = config.transaction;
            
            try {
                this.currencyCode = this.transaction.order.currency.code;
                this.currencySymbol = this.transaction.order.currency.symbol;
                this.amount = (Math.round(this.transaction.order.amount * 100) / 100).toFixed(2);
            } catch (error) {
                console.error('❌ Error procesando currency y amount v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CURRENCY_AND_AMOUNT_PROCESSING_FAILED_V2', this.transactionId, 'method: constructor PaymentMethodFormView.v2');
                throw error;
            }
            
            this.authenticator = config.authenticator;
            this.formElement = config.el;
            this.listeners = config.listeners;
            this.authenticationClosed = false;
            
            try {
                this.wrapper = DOMHelper.querySingleElement(this.formElement, this.config.selectors.paymentWrapper);
            } catch (error) {
                console.error('❌ Error encontrando wrapper element v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'WRAPPER_ELEMENT_NOT_FOUND_V2', this.transactionId, 'method: constructor PaymentMethodFormView.v2');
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
                TrackerHelper.trackEventVariable('ERROR', 'SNIPPETS_INIT_FAILED_V2', this.transactionId, 'method: constructor PaymentMethodFormView.v2');
                throw error;
            }
            
        } catch (error) {
            console.error('❌ Error crítico en constructor PaymentMethodFormView v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHOD_FORM_VIEW_V2_CONSTRUCTOR_FAILED', this.transactionId, 'method: constructor');
            throw error;
        }
    }
    getEl() {
        return this.formElement;
    }
    initializer() {
        try {
            // if (this.mode == 'STANDAR' || this.mode == 'CAPTURE') {
            //     this.initDocumentTypeField();
            //     this.initDocumentNumberField();
            //     this.initCellphoneNumberField();
            //     if (this.mode == 'CAPTURE') {
            //         this.initBrowserSettingsField();
            //     }
            // }
            
            try {
                this.initPayButton();
                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_BUTTON_INITIALIZED_V2', this.transactionId, 'method: initializer PaymentMethodFormView.v2');
            } catch (error) {
                console.error('❌ Error inicializando pay button v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_BUTTON_INIT_FAILED_V2', this.transactionId, 'method: initializer PaymentMethodFormView.v2');
                throw error;
            }
            
            // this.initErrorDisplayer();
            
            try {
                this.initResponseDisplayer();
            } catch (error) {
                console.error('❌ Error inicializando response displayer v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DISPLAYER_INIT_FAILED_V2', this.transactionId, 'method: initializer PaymentMethodFormView.v2');
                throw error;
            }
            
            // this.initPaymentAppDisplayer();
            
            try {
                this.initPaymentMethodDisplayer();
            } catch (error) {
                console.error('❌ Error inicializando payment method displayer v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHOD_DISPLAYER_INIT_FAILED_V2', this.transactionId, 'method: initializer PaymentMethodFormView.v2');
                throw error;
            }
            
        } catch (error) {
            console.error('❌ Error crítico en initializer PaymentMethodFormView v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHOD_FORM_VIEW_V2_INITIALIZER_FAILED', this.transactionId, 'method: initializer PaymentMethodFormView.v2');
            throw error;
        }
    }
    initPaymentMethodDisplayer() {
        var me = this;
        var paymentForm = me;
        me.paymentMethodDisplayer = new PaymentMethodsDisplayerView_v2({
            paymentForm: me
        });
        me.paymentMethodDisplayer.setProcessors(this.processors);
        me.paymentMethodDisplayer.show();
    }
    initPayButton() {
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
                    if (responseData.success) {
                        let paymentMethodResult = responseData.result.paymentMethod;
                        let paymentMethod = me.processors.find(element => element.token == paymentMethodResult);
                        let paymentMethods = [paymentMethod];
                        me.processors = paymentMethods;

                        var brands = paymentMethods[0].brands;
                        me.transaction.settings.brands = brands;
                        me.showPaymentFormView(me.formElement, brands);
                    }
                },
            }
        });
    }
    initResponseDisplayer() {
        var me = this;
        me.responseDisplayer = new ResponseDisplayerView_v2({
            paymentForm: me
        });
    }
    showPaymentFormView(containerEl, brands) {
        this.paymentMethodDisplayer.hide();
        
        let payButtonText = 'Continuar';
        if (this.mode == 'STANDAR') {
            const amountOnlyText = this.numberWithCommas(this.amount);
            payButtonText = this.currencySymbol ? `${this.currencySymbol} ${amountOnlyText}` : `${amountOnlyText} (${this.currencyCode})`;
            payButtonText = `Pagar ${payButtonText}`;
        }
        
        switch (brands[0]) {
            case 'AGORAWEB':
                var FormPanelTemplate = FormPanelTemplateAPP;
                var formPanelTemplateWithMessages = DOMHelper.parseMessages(FormPanelTemplate, this.localeService);
                var formEl = DOMHelper.createElementFromString(formPanelTemplateWithMessages);

                var formContainerEl = document.createElement('div');
                DOMHelper.appendNodes(formContainerEl, formEl);

                this.bindAppForm(formContainerEl);
                DOMHelper.appendNode(containerEl, formContainerEl);
                this.view.setPayButtonText(payButtonText);
                break;
            default:
                var isIntegrationMode1 = this.transaction && 
                    this.transaction.order && 
                    (this.transaction.order.integrationMode === 1 || 
                     this.transaction.order.integrationMode === "1" || 
                     String(this.transaction.order.integrationMode).toLowerCase() === "1");
                
                var useFlutterCardForm = isIntegrationMode1 || this.mode === 'VALIDATE';
                
                var FormPanelTemplate;
                if (useFlutterCardForm) {
                    FormPanelTemplate = FormPanelTemplateCARDVALIDATEFLUTTER;
                    TrackerHelper.trackEventVariable('INFO', 'USING_FLUTTER_TEMPLATE_FROM_METHOD_SELECTION', this.transactionId, 'method: showPaymentFormView PaymentMethodFormView.v2', { mode: this.mode, validate: this.mode === 'VALIDATE' });
                } else {
                    FormPanelTemplate = FormPanelTemplateCARD;
                }
                
                var formPanelTemplateWithMessages = DOMHelper.parseMessages(FormPanelTemplate, this.localeService);
                var formEl = DOMHelper.createElementFromString(formPanelTemplateWithMessages);

                var formContainerEl = document.createElement('div');
                DOMHelper.appendNodes(formContainerEl, formEl);

                this.bindCardForm(formContainerEl, useFlutterCardForm);
                DOMHelper.appendNode(containerEl, formContainerEl);
                this.view.setPayButtonText(payButtonText);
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
        this.view = new PaymentAppFormView_v2({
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
    bindCardForm(formElement, useFlutterCardForm) {
        if (useFlutterCardForm) {
            this.view = new PaymentCardFormView_ValidateFlutter_v2({
                mode: this.mode,
                transactionId: this.transactionId,
                coreVersion: this.coreVersion,
                threedsVersion: this.threedsVersion,
                visualConfig: this.visualConfig,
                el: formElement,
                transaction: this.transaction,
                authenticator: this.authenticator,
                localeService: this.localeService,
                listeners: this.listeners,
                processors: this.processors,
                processorFeatures: this.processorFeatures,
                identifierOrder: this.identifierOrder,
                hashingPaymentApp: this.hashingPaymentApp,
            });
            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_VIEW_FLUTTER_CREATED_FROM_METHOD_SELECTION', this.transactionId, 'method: bindCardForm PaymentMethodFormView.v2', { mode: this.mode });
        } else {
            this.view = new PaymentCardFormView_v2({
                mode: this.mode,
                transactionId: this.transactionId,
                coreVersion: this.coreVersion,
                threedsVersion: this.threedsVersion,
                visualConfig: this.visualConfig,
                // brands: this.brands,
                el: formElement,
                transaction: this.transaction,
                authenticator: this.authenticator,
                localeService: this.localeService,
                listeners: this.listeners,
                processors: this.processors,
                processorFeatures: this.processorFeatures,
                identifierOrder: this.identifierOrder,
                hashingPaymentApp: this.hashingPaymentApp,
            });
            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_VIEW_CREATED_FROM_METHOD_SELECTION', this.transactionId, 'method: bindCardForm PaymentMethodFormView.v2');
        }
        this.view.initializer();
    }
}

const DEFAULT_CONFIG = {
    selectors: {
        paymentWrapper: '[epago-identifier=payment-wrapper]',
        paymentMethod: '[epago-identifier=payment-method]:checked',
    }
}