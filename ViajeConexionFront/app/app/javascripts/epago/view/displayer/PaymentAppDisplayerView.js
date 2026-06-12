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
                console.error('❌ Error mezclando configuración en PaymentAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_DISPLAYER_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor');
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
                console.error('❌ Error asignando paymentForm en PaymentAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_DISPLAYER_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                this.containerEl = DOMHelper.querySingleElement(
                    this.paymentForm.formElement,
                    this.config.selectors.container
                );
                this.globalWrapperEl = this.paymentForm.wrapper;
            } catch (error) {
                console.error('❌ Error consultando elementos en PaymentAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_DISPLAYER_ELEMENTS_QUERY_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                this.elements = {};
                this.initializer();
            } catch (error) {
                console.error('❌ Error inicializando PaymentAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_DISPLAYER_INIT_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

        } catch (error) {
            console.error('❌ Error en constructor de PaymentAppDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_DISPLAYER_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor', {
                error: error.message || error,
                hasPaymentForm: !!config.paymentForm
            });
            throw error;
        }
    }
    initializer(){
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
        
        me.setSelectDocumentType();
        me.setInputDocumentNumber();
        me.setInputCellphoneNumber();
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

        } catch (error) {
            console.error('❌ Error en setRetryMode de PaymentAppDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_SET_RETRY_MODE_FAILED', this.transactionId, 'method: setRetryMode', {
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
                console.error('❌ Error limpiando en show de PaymentAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_SHOW_CLEAR_FAILED', me.transactionId, 'method: show', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                DOMHelper.addClass(me.globalWrapperEl, this.isRetryMode ? 'appsretry-mode' : 'apps-mode');
            } catch (error) {
                console.error('❌ Error configurando modo en show de PaymentAppDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_SHOW_MODE_SET_FAILED', me.transactionId, 'method: show', {
                    error: error.message || error
                });
                throw error;
            }

            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_APP_SHOW_COMPLETED', me.transactionId, 'method: show', {
                isRetryMode: me.isRetryMode,
                wrapperMode: this.isRetryMode ? 'appsretry-mode' : 'apps-mode'
            });
        } catch (error) {
            console.error('❌ Error en show de PaymentAppDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_SHOW_FAILED', this.transactionId, 'method: show', {
                error: error.message || error,
                isRetryMode: this.isRetryMode
            });
            throw error;
        }
    }
}
const DEFAULT_CONFIG={
    selectors:{
        container : '[epago-identifier=payment-app-container]',
        selectDocumentType: '[epago-identifier=document-type]',
        inputDocumentNumber: '[epago-identifier=document-number]',
        inputCellphoneNumber: '[epago-identifier=cellphone-number]',
    }
}