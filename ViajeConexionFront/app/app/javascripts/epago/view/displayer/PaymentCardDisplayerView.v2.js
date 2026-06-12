import DOMHelper from "../../helpers/DOMHelper";
import ObjectHelper from "../../helpers/ObjectHelper";
import CardBrandsSnippet from "../../snippet/CardBrandsSnippet";
import BackButtonView from "../button/BackButtonView";
import DeleteButtonView_v2 from "../button/DeleteButtonView.v2";
import EyeButtonView from "../button/EyeButtonView";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class PaymentCardDisplayerView {

    constructor(config) {
        try {
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración en PaymentCardDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DISPLAYER_V2_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor PaymentCardDisplayerView.v2');
                throw error;
            }

            try {
                if (this.config.paymentForm) {
                    this.paymentForm = config.paymentForm;
                    this.localeService = this.paymentForm.localeService;

                } else {
                    TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DISPLAYER_V2_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor PaymentCardDisplayerView.v2');
                    throw Error('ErrorDisplayerView paymentForm is required in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando paymentForm en PaymentCardDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DISPLAYER_V2_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                this.containerEl = DOMHelper.querySingleElement(
                    this.paymentForm.formElement,
                    this.config.selectors.container
                );
                this.bodyContainerEl = DOMHelper.querySingleElement(
                    this.containerEl,
                    this.config.selectors.bodyContainer
                );
                this.formContainerEl = DOMHelper.querySingleElement(
                    this.containerEl,
                    this.config.selectors.formContainer
                );
                this.cardViewContainerEl = DOMHelper.querySingleElement(
                    this.paymentForm.formElement,
                    this.config.selectors.cardViewContainer
                );
                this.globalWrapperEl = this.paymentForm.wrapper;
            } catch (error) {
                console.error('❌ Error consultando elementos en PaymentCardDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DISPLAYER_V2_ELEMENTS_QUERY_FAILED', config.transactionId, 'method: constructor PaymentCardDisplayerView.v2');
                throw error;
            }

            try {
                this.elements = {};
                this.initializer();
            } catch (error) {
                console.error('❌ Error inicializando PaymentCardDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DISPLAYER_V2_INIT_FAILED', config.transactionId, 'method: constructor PaymentCardDisplayerView.v2');
                throw error;
            }

            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_DISPLAYER_V2_CONSTRUCTOR_COMPLETED', config.transactionId, 'method: constructor PaymentCardDisplayerView.v2', {
                hasPaymentForm: !!this.paymentForm,
                hasLocaleService: !!this.localeService,
                hasContainerEl: !!this.containerEl
            });
        } catch (error) {
            console.error('❌ Error en constructor de PaymentCardDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DISPLAYER_V2_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor PaymentCardDisplayerView.v2', {
                error: error.message || error,
                hasPaymentForm: !!config.paymentForm
            });
            throw error;
        }
    }
    getEl() {
        return this.containerEl;
    }
    initBackButton() {
        var me = this;

        var backButtonEl = DOMHelper.querySingleElement(
            me.getEl(),
            '[epago-identifier=back-button]'
        );
        if (backButtonEl) {
            me.deleteButton = new BackButtonView({
                containerView: me,
                listeners: {
                    doBackAction: function () {
                        // me.clear();
                        me.onBackAction();
                    }
                }
            });
        } else {
            var transactionId = me.paymentForm && me.paymentForm.transactionId ? me.paymentForm.transactionId : null;
            TrackerHelper.trackEventVariable('INFO', 'BACK_BUTTON_NOT_FOUND_SKIPPING_INIT', transactionId, 'method: initBackButton PaymentCardDisplayerView.v2');
        }
    }
    onBackAction() {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            doBackAction = listeners.doBackAction ? listeners.doBackAction : ObjectHelper.emptyFunction;
            doBackAction();
    }
    initDeleteButton() {
        var me = this;
        var deleteButtonEl = DOMHelper.querySingleElement(
            me.getEl(),
            '[epago-identifier=delete-button]'
        );
        if (deleteButtonEl) {
            me.deleteButton = new DeleteButtonView_v2({
                containerView: me,
                listeners: {
                    doDeleteAction: function () {
                        me.onDeleteAction();
                    }
                }
            });
        } else {
            var transactionId = me.paymentForm && me.paymentForm.transactionId ? me.paymentForm.transactionId : null;
            TrackerHelper.trackEventVariable('INFO', 'DELETE_BUTTON_NOT_FOUND_SKIPPING_INIT', transactionId, 'method: initDeleteButton PaymentCardDisplayerView.v2');
        }
    }
    // onAction() {
    onDeleteAction() {
        try {
            var me = this,
                config = me.config,
                listeners = config.listeners ? config.listeners : {},
                // doAction = listeners.doAction ? listeners.doAction : ObjectHelper.emptyFunction;
                // doAction();
                doDeleteAction = listeners.doDeleteAction ? listeners.doDeleteAction : ObjectHelper.emptyFunction;

            try {
                doDeleteAction();
                TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_V2_DELETE_ACTION_EXECUTED', me.transactionId, 'method: onDeleteAction PaymentCardDisplayerView.v2');
            } catch (error) {
                console.error('❌ Error ejecutando acción de eliminación en PaymentCardDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_V2_DELETE_ACTION_EXECUTION_FAILED', me.transactionId, 'method: onDeleteAction PaymentCardDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en onDeleteAction de PaymentCardDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_V2_DELETE_ACTION_FAILED', this.transactionId, 'method: onDeleteAction PaymentCardDisplayerView.v2', {
                error: error.message || error
            });
            throw error;
        }
    }
    initEyeButton() {
        var me = this;
        me.eyeButton = new EyeButtonView({
            containerView: me,
            listeners: {
                doEyeAction: function () {
                    // me.clear();
                    me.onEyeAction();
                }
            }
        });
    }
    onEyeAction() {
        try {
            var me = this,
                config = me.config,
                listeners = config.listeners ? config.listeners : {},
                doEyeAction = listeners.doEyeAction ? listeners.doEyeAction : ObjectHelper.emptyFunction;

            try {
                doEyeAction();
                TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_V2_EYE_ACTION_EXECUTED', me.transactionId, 'method: onEyeAction PaymentCardDisplayerView.v2');
            } catch (error) {
                console.error('❌ Error ejecutando acción de ojo en PaymentCardDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_V2_EYE_ACTION_EXECUTION_FAILED', me.transactionId, 'method: onEyeAction PaymentCardDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en onEyeAction de PaymentCardDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_V2_EYE_ACTION_FAILED', this.transactionId, 'method: onEyeAction PaymentCardDisplayerView.v2', {
                error: error.message || error
            });
            throw error;
        }
    }
    onEyeSavedCardAction() {
        try {
            var me = this,
                config = me.config,
                listeners = config.listeners ? config.listeners : {},
                doEyeSavedCardAction = listeners.doEyeSavedCardAction ? listeners.doEyeSavedCardAction : ObjectHelper.emptyFunction;

            try {
                doEyeSavedCardAction();
                TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_V2_EYE_SAVED_CARD_ACTION_EXECUTED', me.transactionId, 'method: onEyeSavedCardAction PaymentCardDisplayerView.v2');
            } catch (error) {
                console.error('❌ Error ejecutando acción de ojo para tarjeta guardada en PaymentCardDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_V2_EYE_SAVED_CARD_ACTION_EXECUTION_FAILED', me.transactionId, 'method: onEyeSavedCardAction PaymentCardDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en onEyeSavedCardAction de PaymentCardDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_V2_EYE_SAVED_CARD_ACTION_FAILED', this.transactionId, 'method: onEyeSavedCardAction PaymentCardDisplayerView.v2', {
                error: error.message || error
            });
            throw error;
        }
    }
    initializer() {
        this.bindInputElement('headerPaymentMethod');
        this.bindInputElement('imagePaymentMethod');
        this.initCardBrands();
        this.bindInputElement('checkSaveCard');
        this.bindInputElement('inputCardNumber');
        this.bindInputElement('inputExpirationDate');
        this.bindInputElement('inputSecurityCode');
        this.bindInputElement('inputCardholderName');
        this.isRetryMode = false;
        this.isNewCard = true;
    }
    bindInputElement(elementIdentifier) {
        var element = DOMHelper.querySingleElement(
            this.containerEl,
            this.config.selectors[elementIdentifier]
        );
        if (element) {
            this.elements[elementIdentifier] = element;
        }
    }
    initCardBrands() {
        var cardBrandsContainer = DOMHelper.querySingleElement(
            this.cardViewContainerEl,
            this.config.selectors.cardBrands
        );
        if (cardBrandsContainer) {
            this.cardBrands = new CardBrandsSnippet({
                el: cardBrandsContainer,
                accept: this.config.brands
            });
        }
    }
    clear(me) {
        try {
            DOMHelper.removeClass(me.globalWrapperEl, 'methods-mode'); // modo de respuesta en main.css
            DOMHelper.removeClass(me.globalWrapperEl, 'response-mode'); // modo de respuesta en main.css

            // Validar que processors existe y tiene elementos antes de acceder
            if (me.paymentForm && me.paymentForm.processors && Array.isArray(me.paymentForm.processors) && me.paymentForm.processors.length > 0) {
                me.setHeaderPaymentMethod(me.paymentForm.processors[0].name);
                me.setImagePaymentMethod(me.paymentForm.processors[0].token);
            } else {
                const errorMessage = 'No se encontraron processors válidos en la configuración. El componente no puede continuar sin processors.';
                console.error('❌ PaymentCardDisplayerView.v2 - Error de configuración:', errorMessage);
                
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DISPLAYER_NO_PROCESSORS_CONFIG', me.transactionId, 'method: clear PaymentCardDisplayerView.v2', {
                    hasPaymentForm: !!me.paymentForm,
                    hasProcessors: !!(me.paymentForm && me.paymentForm.processors),
                    processorsIsArray: me.paymentForm && me.paymentForm.processors ? Array.isArray(me.paymentForm.processors) : false,
                    processorsLength: me.paymentForm && me.paymentForm.processors ? me.paymentForm.processors.length : 0,
                    errorType: 'CONFIGURATION_ERROR'
                });
                
                throw new Error(errorMessage);
            }
            
            me.setCheckSaveCard();
            me.setInputCardNumber();
            me.setInputExpirationDate();
            me.setInputSecurityCode();
            me.setInputCardholderName();
            // me.setInputSecurityCodeSavedCard();
        } catch (error) {
            console.error('❌ Error en clear de PaymentCardDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DISPLAYER_CLEAR_FAILED', me.transactionId, 'method: clear PaymentCardDisplayerView.v2', {
                error: error.message || error,
                hasPaymentForm: !!me.paymentForm,
                hasProcessors: !!(me.paymentForm && me.paymentForm.processors),
                processorsLength: me.paymentForm && me.paymentForm.processors ? me.paymentForm.processors.length : 0
            });
            throw error;
        }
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
        // Solo agregar clases si hay un valor válido
        if(newValue && newValue.trim()){
            DOMHelper.addClass(this.elements.imagePaymentMethod, newValue);
            DOMHelper.addClass(this.elements.headerPaymentMethod, newValue);
        }
    }

    setCheckSaveCard(value) {
        var newValue = false;
        if (value) {
            newValue = value;
        }
        this.elements.checkSaveCard.checked = newValue;
    }
    setInputCardNumber(value) {
        var newValue = '';
        if (value && value.length > 0) {
            newValue = value;
        }
        this.elements.inputCardNumber.value = newValue;
    }
    setInputExpirationDate(value) {
        var newValue = '';
        if (value && value.length > 0) {
            newValue = value;
        }
        this.elements.inputExpirationDate.value = newValue;
    }
    setInputSecurityCode(value) {
        var newValue = '';
        if (value && value.length > 0) {
            newValue = value;
        }
        this.elements.inputSecurityCode.value = newValue;
    }
    setInputCardholderName(value) {
        var newValue = '';
        if (value && value.length > 0) {
            newValue = value;
        }
        if (this.elements.inputCardholderName.readOnly != true) {
            this.elements.inputCardholderName.value = newValue;
        }
    }
    setBrands(dataBrands) {
        this.brands = dataBrands;
        this.cardViewContainerEl.className = '';
        this.cardBrands.refresh(this.brands);
        if (dataBrands.length == 1) {
            this.cardViewContainerEl.className = dataBrands[0];
        }
    }
    setVisualMode(mode) {
        var me = this;
        this.clear(me);
        switch (mode) {
            case 'STANDAR': me.visualMode = 'PAYMENT'; break;
            case 'VALIDATE': me.visualMode = 'VALIDATE'; break;
            default: me.visualMode = 'PAYMENT-TOKEN';
        }
        DOMHelper.removeClass(me.bodyContainerEl, 'PAYMENT');
        DOMHelper.removeClass(me.bodyContainerEl, 'VALIDATE');
        DOMHelper.removeClass(me.bodyContainerEl, 'PAYMENT-TOKEN');
        DOMHelper.addClass(me.bodyContainerEl, me.visualMode);
    }
    setRetryMode(isRetryMode) {
        this.isRetryMode = isRetryMode;
    }
    show() {
        try {
            var me = this;
            try {
                this.clear(me);
            } catch (error) {
                console.error('❌ Error limpiando en show de PaymentCardDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_V2_SHOW_CLEAR_FAILED', me.transactionId, 'method: show PaymentCardDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                DOMHelper.addClass(me.globalWrapperEl, this.isRetryMode ? 'cardsretry-mode' : 'cards-mode');
                DOMHelper.addClass(me.formContainerEl, 'new-card');
            } catch (error) {
                console.error('❌ Error configurando modo en show de PaymentCardDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_V2_SHOW_MODE_SET_FAILED', me.transactionId, 'method: show PaymentCardDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                me.initBackButton();
                me.initDeleteButton();
                me.initEyeButton();
            } catch (error) {
                console.error('❌ Error inicializando botones en show de PaymentCardDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_V2_SHOW_BUTTONS_INIT_FAILED', me.transactionId, 'method: show PaymentCardDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en show de PaymentCardDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_V2_SHOW_FAILED', this.transactionId, 'method: show PaymentCardDisplayerView.v2', {
                error: error.message || error,
                isRetryMode: this.isRetryMode
            });
            throw error;
        }
    }
}
const DEFAULT_CONFIG = {
    selectors: {
        container: '[epago-identifier=payment-form-container]',
        bodyContainer: '[epago-identifier=epago-body]',
        formContainer: '[epago-container=form]',
        headerPaymentMethod: '[epago-identifier=payment-method]', 
        imagePaymentMethod: '[epago-identifier=image-payment-method]',
        cardViewContainer: '[epago-identifier=card-viewer]',
        cardBrands: '[epago-identifier=card-brands]',
        checkSaveCard: '[epago-identifier=save-card]',
        inputCardNumber: '[epago-identifier=card-number]',
        inputExpirationDate: '[epago-identifier=expiration-date]',
        inputSecurityCode: '[epago-identifier=security-code]',
        inputCardholderName: '[epago-identifier=cardholder-name]',
        // inputSecurityCodeSavedCard: '[epago-identifier=security-code-savedcard]',
    }
}