import DOMHelper from "../../helpers/DOMHelper";
import ObjectHelper from "../../helpers/ObjectHelper";
import CardBrandsSnippet from "../../snippet/CardBrandsSnippet";
// import ActionButtonView from "../button/ActionButtonView";
import DeleteButtonView from "../button/DeleteButtonView";
import EyeButtonView from "../button/EyeButtonView";
import EyeSavedCardButtonView from "../button/EyeSavedCardButtonView";
// import ActionSelectView from "../button/ActionSelectView";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class PaymentCardDisplayerView {

    constructor(config) {
        try {
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración en PaymentCardDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DISPLAYER_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                if (this.config.paymentForm) {
                    this.paymentForm = config.paymentForm;
                    this.localeService = this.paymentForm.localeService;
                } else {
                    throw Error('ErrorDisplayerView paymentForm is required in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando paymentForm en PaymentCardDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DISPLAYER_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                this.containerEl = DOMHelper.querySingleElement(
                    this.paymentForm.formElement,
                    this.config.selectors.container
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
                console.error('❌ Error consultando elementos en PaymentCardDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DISPLAYER_ELEMENTS_QUERY_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                this.elements = {};
                this.initializer();
            } catch (error) {
                console.error('❌ Error inicializando PaymentCardDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DISPLAYER_INIT_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

        } catch (error) {
            console.error('❌ Error en constructor de PaymentCardDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DISPLAYER_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor', {
                error: error.message || error,
                hasPaymentForm: !!config.paymentForm
            });
            throw error;
        }
    }
    getEl() {
        return this.containerEl;
    }
    initDeleteButton() {
        var me = this;
        me.deleteButton = new DeleteButtonView({
            containerView: me,
            listeners: {
                doAction: function () {
                    // me.clear();
                    me.onAction();
                }
            }
        });
    }
    onAction() {
        try {
            var me = this,
                config = me.config,
                listeners = config.listeners ? config.listeners : {},
                doAction = listeners.doAction ? listeners.doAction : ObjectHelper.emptyFunction;

            try {
                doAction();
                TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_DELETE_ACTION_EXECUTED', me.transactionId, 'method: onAction', {
                    isNewCard: me.isNewCard,
                    isRetryMode: me.isRetryMode
                });
            } catch (error) {
                console.error('❌ Error ejecutando acción de eliminación en PaymentCardDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DELETE_ACTION_EXECUTION_FAILED', me.transactionId, 'method: onAction', {
                    isNewCard: me.isNewCard,
                    isRetryMode: me.isRetryMode,
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en onAction de PaymentCardDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_DELETE_ACTION_FAILED', this.transactionId, 'method: onAction', {
                error: error.message || error,
                isNewCard: this.isNewCard,
                isRetryMode: this.isRetryMode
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
                TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_EYE_ACTION_EXECUTED', me.transactionId, 'method: onEyeAction', {
                    isNewCard: me.isNewCard,
                    isRetryMode: me.isRetryMode
                });
            } catch (error) {
                console.error('❌ Error ejecutando acción de ojo en PaymentCardDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_EYE_ACTION_EXECUTION_FAILED', me.transactionId, 'method: onEyeAction', {
                    isNewCard: me.isNewCard,
                    isRetryMode: me.isRetryMode,
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en onEyeAction de PaymentCardDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_EYE_ACTION_FAILED', this.transactionId, 'method: onEyeAction', {
                error: error.message || error,
                isNewCard: this.isNewCard,
                isRetryMode: this.isRetryMode
            });
            throw error;
        }
    }
    initEyeSavedCardButton() {
        var me = this;
        me.eyeSavedCardButton = new EyeSavedCardButtonView({
            containerView: me,
            listeners: {
                doEyeSavedCardAction: function () {
                    // me.clear();
                    me.onEyeSavedCardAction();
                }
            }
        });
    }
    onEyeSavedCardAction() {
        try {
            var me = this,
                config = me.config,
                listeners = config.listeners ? config.listeners : {},
                doEyeSavedCardAction = listeners.doEyeSavedCardAction ? listeners.doEyeSavedCardAction : ObjectHelper.emptyFunction;

            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_EYE_SAVED_CARD_ACTION_CLICKED', me.transactionId, 'method: onEyeSavedCardAction', {
                hasDoEyeSavedCardAction: !!doEyeSavedCardAction,
                isNewCard: me.isNewCard,
                isRetryMode: me.isRetryMode
            });

            try {
                doEyeSavedCardAction();
                TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_EYE_SAVED_CARD_ACTION_EXECUTED', me.transactionId, 'method: onEyeSavedCardAction', {
                    isNewCard: me.isNewCard,
                    isRetryMode: me.isRetryMode
                });
            } catch (error) {
                console.error('❌ Error ejecutando acción de ojo en tarjeta guardada en PaymentCardDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_EYE_SAVED_CARD_ACTION_EXECUTION_FAILED', me.transactionId, 'method: onEyeSavedCardAction', {
                    isNewCard: me.isNewCard,
                    isRetryMode: me.isRetryMode,
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en onEyeSavedCardAction de PaymentCardDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_EYE_SAVED_CARD_ACTION_FAILED', this.transactionId, 'method: onEyeSavedCardAction', {
                error: error.message || error,
                isNewCard: this.isNewCard,
                isRetryMode: this.isRetryMode
            });
            throw error;
        }
    }
    initializer() {
        this.initCardBrands();
        this.bindInputElement('selectSavedCard');
        this.bindInputElement('inputCardNumber');
        this.bindInputElement('inputExpirationDate');
        this.bindInputElement('inputSecurityCode');
        this.bindInputElement('inputCardholderName');
        this.bindInputElement('inputSecurityCodeSavedCard');
        // this.initialize();
        // this.initializeSavedCard();
        this.isRetryMode = false;
        this.isNewCard = true;
    }
    // initialize() {
    //     this.bindInputElement('inputCardNumber');
    //     this.bindInputElement('inputExpirationDate');
    //     this.bindInputElement('inputSecurityCode');
    //     this.bindInputElement('inputCardholderName');
    // }
    // initializeSavedCard() {
    //     this.bindInputElement('inputSecurityCodeSavedCard');        
    // }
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
        DOMHelper.removeClass(me.globalWrapperEl, 'methods-mode'); // modo de respuesta en main.css
        DOMHelper.removeClass(me.globalWrapperEl, 'response-mode'); // modo de respuesta en main.css

        // me.setSelectSavedCard();
        me.setInputCardNumber();
        me.setInputExpirationDate();
        me.setInputSecurityCode();
        me.setInputCardholderName();
        me.setInputSecurityCodeSavedCard();
    }
    setSelectSavedCard(value) {
        // var newValue = '';
        var newValue = 0;
        if (value && value.length > 0) {
            newValue = value;
        }
        // this.elements.selectSavedCard.value = newValue;
        this.elements.selectSavedCard.selectedIndex = newValue;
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
    setInputSecurityCodeSavedCard(value) {
        var newValue = '';
        if (value && value.length > 0) {
            newValue = value;
        }
        this.elements.inputSecurityCodeSavedCard.value = newValue;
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
    setIsNewCard(isNewCard) {
        try {
            var previousIsNewCard = this.isNewCard;
            if (previousIsNewCard === isNewCard) {
                return;
            }
            this.isNewCard = isNewCard;
            var me = this;

            try {
                this.clear(me);
            } catch (error) {
                console.error('❌ Error limpiando en setIsNewCard de PaymentCardDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_SET_IS_NEW_CARD_CLEAR_FAILED', me.transactionId, 'method: setIsNewCard', {
                    isNewCard: isNewCard,
                    error: error.message || error
                });
                throw error;
            }

            try {
                if (this.isNewCard) {
                    // this.initialize();
                    DOMHelper.removeClass(me.formContainerEl, 'saved-card'); // modo de respuesta en main.css
                    DOMHelper.addClass(me.formContainerEl, 'new-card');
                }
                else {
                    // this.initializeSavedCard();
                    DOMHelper.removeClass(me.formContainerEl, 'new-card'); // modo de respuesta en main.css
                    DOMHelper.addClass(me.formContainerEl, 'saved-card');
                }
            } catch (error) {
                console.error('❌ Error configurando modo de tarjeta en PaymentCardDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_SET_MODE_FAILED', me.transactionId, 'method: setIsNewCard', {
                    isNewCard: isNewCard,
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en setIsNewCard de PaymentCardDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_SET_IS_NEW_CARD_FAILED', this.transactionId, 'method: setIsNewCard', {
                error: error.message || error,
                isNewCard: this.isNewCard,
                isRetryMode: this.isRetryMode
            });
            throw error;
        }
    }
    // setCardNumberValue(value) {
    //     var newValue = '**** **** **** ****';
    //     if (value && value.length > 0) {
    //         newValue = value;
    //     }
    //     DOMHelper.clearElement(this.elements.cardNumberValue);
    //     DOMHelper.appendNode(this.elements.cardNumberValue, newValue);
    // }
    // setCardholderNameValue(value) {
    //     var newValue = this.localeService.getMessage('CARDVIEWER.INITIAL.CARDHOLDERNAME');
    //     if (value && value.length > 0) {
    //         newValue = value;
    //     }
    //     DOMHelper.clearElement(this.elements.cardHolderNameValue);
    //     DOMHelper.appendNode(this.elements.cardHolderNameValue, newValue);
    // }
    // setExpirationDateValue(value) {
    //     var newValue = '••/••';
    //     if (value && value.length > 0) {
    //         newValue = value;
    //     }
    //     DOMHelper.clearElement(this.elements.expirationDateValue);
    //     DOMHelper.appendNode(this.elements.expirationDateValue, newValue);
    // }
    // setSecurityCodeValue(value) {
    //     var newValue = '***';
    //     if (!this.isAmex()) {
    //         newValue = '****';
    //     }
    //     if (value && value.length > 0) {
    //         newValue = value;
    //     }
    //     DOMHelper.clearElement(this.elements.securityCodeValue);
    //     DOMHelper.clearElement(this.elements.securityCodeFrontValue);
    //     DOMHelper.appendNode(this.elements.securityCodeValue, newValue);
    //     DOMHelper.appendNode(this.elements.securityCodeFrontValue, newValue);
    // }
    isAmex() {
        if (this.brands && this.brands.length == 1 && this.brands[0] === 'AMEX') {
            return true;
        } else {
            return false;
        }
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
                console.error('❌ Error limpiando en show de PaymentCardDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_SHOW_CLEAR_FAILED', me.transactionId, 'method: show', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                DOMHelper.addClass(me.globalWrapperEl, this.isRetryMode ? 'cardsretry-mode' : 'cards-mode');
                DOMHelper.addClass(me.formContainerEl, 'new-card');
            } catch (error) {
                console.error('❌ Error configurando modo en show de PaymentCardDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_SHOW_MODE_SET_FAILED', me.transactionId, 'method: show', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                // me.initActionSelect();
                me.initDeleteButton();
                me.initEyeButton();
                me.initEyeSavedCardButton();
            } catch (error) {
                console.error('❌ Error inicializando botones en show de PaymentCardDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_SHOW_BUTTONS_INIT_FAILED', me.transactionId, 'method: show', {
                    error: error.message || error
                });
                throw error;
            }

        } catch (error) {
            console.error('❌ Error en show de PaymentCardDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_SHOW_FAILED', this.transactionId, 'method: show', {
                error: error.message || error,
                isRetryMode: this.isRetryMode,
                isNewCard: this.isNewCard
            });
            throw error;
        }
    }
}
const DEFAULT_CONFIG = {
    selectors: {
        container: '[epago-identifier=payment-form-container]',
        formContainer: '[epago-container=form]',
        cardViewContainer: '[epago-identifier=card-viewer]',
        cardBrands: '[epago-identifier=card-brands]',
        selectSavedCard: '[epago-identifier=saved-card]',
        inputCardNumber: '[epago-identifier=card-number]',
        inputExpirationDate: '[epago-identifier=expiration-date]',
        inputSecurityCode: '[epago-identifier=security-code]',
        inputCardholderName: '[epago-identifier=cardholder-name]',
        inputSecurityCodeSavedCard: '[epago-identifier=security-code-savedcard]',
    }
}