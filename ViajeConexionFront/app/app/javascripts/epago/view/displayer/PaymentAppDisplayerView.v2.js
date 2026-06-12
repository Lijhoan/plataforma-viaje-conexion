import DOMHelper from "../../helpers/DOMHelper";
import ObjectHelper from "../../helpers/ObjectHelper";
import ActionButtonView from "../button/ActionButtonView";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class PaymentAppDisplayerView {

    constructor(config) {
        try {
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración en PaymentAppDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_DISPLAYER_V2_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor PaymentAppDisplayerView.v2');
                throw error;
            }

            try {
                if(this.config.paymentForm){
                    this.paymentForm = config.paymentForm;
                    this.localeService=this.paymentForm.localeService;
                }else{
                    throw Error('ErrorDisplayerView paymentForm is required in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando paymentForm en PaymentAppDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_DISPLAYER_V2_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor PaymentAppDisplayerView.v2',{
                    error: error.message || error
                });
                throw error;
            }

            try {
                this.containerEl = DOMHelper.querySingleElement(
                    this.paymentForm.formElement,
                    this.config.selectors.container
                );
                this.globalWrapperEl = this.paymentForm.wrapper;
            } catch (error) {
                console.error('❌ Error consultando elementos en PaymentAppDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_DISPLAYER_V2_ELEMENTS_QUERY_FAILED', config.transactionId, 'method: constructor PaymentAppDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                this.elements = {};
                this.initializer();
            } catch (error) {
                console.error('❌ Error inicializando PaymentAppDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_DISPLAYER_V2_INIT_FAILED', config.transactionId, 'method: constructor PaymentAppDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_APP_DISPLAYER_V2_CONSTRUCTOR_COMPLETED', config.transactionId, 'method: constructor PaymentAppDisplayerView.v2', {
                hasPaymentForm: !!this.paymentForm,
                hasLocaleService: !!this.localeService,
                hasContainerEl: !!this.containerEl
            });
        } catch (error) {
            console.error('❌ Error en constructor de PaymentAppDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_DISPLAYER_V2_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor PaymentAppDisplayerView.v2', {
                error: error.message || error,
                hasPaymentForm: !!config.paymentForm
            });
            throw error;
        }
    }
    initializer(){
        this.bindInputElement('headerPaymentMethod');
        this.bindInputElement('imagePaymentMethod');
        this.bindInputElement('selectDocumentType');
        this.bindInputElement('inputDocumentNumber');
        this.bindInputElement('inputCellphoneNumber');
        this.isRetryMode = false;
    }
    bindInputElement(elementIdentifier){
        var element = DOMHelper.querySingleElement(
            this.containerEl,
            this.config.selectors[elementIdentifier]
        );
        if(element){
            this.elements[elementIdentifier]=element;
        }
    }
    getEl() {
        return this.containerEl;
    }
    clear(me){
        DOMHelper.removeClass(me.globalWrapperEl,'methods-mode'); // modo de respuesta en main.css
        DOMHelper.removeClass(me.globalWrapperEl,'response-mode'); // modo de respuesta en main.css
        
        me.setHeaderPaymentMethod(me.paymentForm.processors[0].name);
        me.setImagePaymentMethod(me.paymentForm.processors[0].token);
        me.setSelectDocumentType();
        me.setInputDocumentNumber();
        me.setInputCellphoneNumber();
    }
    setHeaderPaymentMethod(value){
        var newValue='';
        if(value&&value.length>0){
            newValue=value;
        }
        this.elements.headerPaymentMethod.innerHTML = newValue;
    }
    setImagePaymentMethod(value){
        var newValue='';
        if(value&&value.length>0){
            newValue=value;
        }
        DOMHelper.addClass(this.elements.imagePaymentMethod, newValue);
        DOMHelper.addClass(this.elements.headerPaymentMethod, newValue);
    }
    setSelectDocumentType(value){
        var newValue='0';
        if(value&&value.length>0){
            newValue=value;
        }        
        this.elements.selectDocumentType.options[newValue].selected = true;
    }
    setInputDocumentNumber(value){
        var newValue='';
        if(value&&value.length>0){
            newValue=value;
        }
        this.elements.inputDocumentNumber.value = newValue;
    }
    setInputCellphoneNumber(value){
        var newValue='';
        if(value&&value.length>0){
            newValue=value;
        }
        this.elements.inputCellphoneNumber.value = newValue;
    }
    setRetryMode(isRetryMode) {
        try {
            var previousIsRetryMode = this.isRetryMode;
            this.isRetryMode = isRetryMode;

            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_APP_V2_SET_RETRY_MODE', this.transactionId, 'method: setRetryMode PaymentAppDisplayerView.v2', {
                previousIsRetryMode: previousIsRetryMode,
                newIsRetryMode: isRetryMode
            });
        } catch (error) {
            console.error('❌ Error en setRetryMode de PaymentAppDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_V2_SET_RETRY_MODE_FAILED', this.transactionId, 'method: setRetryMode PaymentAppDisplayerView.v2', {
                error: error.message || error,
                isRetryMode: this.isRetryMode
            });
            throw error;
        }
    }
    show(){
        try {
            var me=this;

            try {
                this.clear(me);
            } catch (error) {
                console.error('❌ Error limpiando en show de PaymentAppDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_V2_SHOW_CLEAR_FAILED', me.transactionId, 'method: show PaymentAppDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                DOMHelper.addClass(me.globalWrapperEl, this.isRetryMode ? 'appsretry-mode' : 'apps-mode');
                TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_APP_V2_SHOW_MODE_SET', me.transactionId, 'method: show PaymentAppDisplayerView.v2', {
                    wrapperMode: this.isRetryMode ? 'appsretry-mode' : 'apps-mode',
                    isRetryMode: me.isRetryMode
                });
            } catch (error) {
                console.error('❌ Error configurando modo en show de PaymentAppDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_V2_SHOW_MODE_SET_FAILED', me.transactionId, 'method: show PaymentAppDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_APP_V2_SHOW_COMPLETED', me.transactionId, 'method: show PaymentAppDisplayerView.v2', {
                isRetryMode: me.isRetryMode,
                wrapperMode: this.isRetryMode ? 'appsretry-mode' : 'apps-mode'
            });
        } catch (error) {
            console.error('❌ Error en show de PaymentAppDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_V2_SHOW_FAILED', this.transactionId, 'method: show PaymentAppDisplayerView.v2', {
                error: error.message || error,
                isRetryMode: this.isRetryMode
            });
            throw error;
        }
    }
}
const DEFAULT_CONFIG={
    selectors:{
        container: '[epago-identifier=payment-app-container]',
        headerPaymentMethod: '[epago-identifier=payment-method]', 
        imagePaymentMethod: '[epago-identifier=image-payment-method]', 
        selectDocumentType: '[epago-identifier=document-type]',
        inputDocumentNumber: '[epago-identifier=document-number]',
        inputCellphoneNumber: '[epago-identifier=cellphone-number]',
    }
}