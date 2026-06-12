import DOMHelper from "../../helpers/DOMHelper";
import ObjectHelper from "../../helpers/ObjectHelper";
import LocaleService from "../../locale/LocaleService.v2";
import CardNumberFieldView_v2 from "../field/CardNumberFieldView.v2";
import ExpirationDateFieldView_v2 from "../field/ExpirationDateFieldView.v2";
import SecurityCodeFieldView_v2 from "../field/SecurityCodeFieldView.v2";
import CardholderNameFieldView_v2 from "../field/CardholderNameFieldView.v2";
import CardDisplayerView from "../displayer/CardDisplayerView";
import ErrorDisplayerView from "../displayer/ErrorDisplayerView";
import LoadingMaskSnippet_v2 from "../../snippet/LoadingMaskSnippet.v2";
import ResponseDisplayerView_v2 from "../displayer/ResponseDisplayerView.v2";
import PaymentPaymentType from "../../types/PaymentPaymentType";
import AuthenticationDisplayerView from "../displayer/AuthenticationDisplayerView";
import ModalLayerSnippet_v2 from "../../snippet/ModalLayerSnippet.v2";
import BrowserSettingsFieldView from "../field/BrowserSettingsFieldView";
import PaymentCardDisplayerView_v2 from "../displayer/PaymentCardDisplayerView.v2";
import CardListFieldView_v2 from "../field/CardListFieldView.v2";
import PayCardButtonView_v2 from "../button/PayCardButtonView.v2";
import EnvironmentHelper from "../../helpers/EnvironmentHelper";
import AjaxHelper from "../../helpers/AjaxHelper";
import InstallmentFieldView_v2 from "../field/InstallmentFieldView.v2";
import SaveCardFieldView from "../field/SaveCardFieldView";
import DeferredInstallmentFieldView_v2 from "../field/DeferredInstallmentFieldView.v2";
import SnackbarDisplayerView from "../displayer/SnackbarDisplayerView";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class PaymentCardFormView {
    constructor(config) {
        try {
            this.processors = config.processors;
            this.processorFeatures = config.processorFeatures;
            this.mode = config.mode;
            this.transactionId = config.transactionId;
            this.coreVersion = config.coreVersion;
            this.threedsVersion = config.threedsVersion;
            this.visualConfig = config.visualConfig;
            this.identifierOrder = config.identifierOrder;
            this.hashingPaymentApp = config.hashingPaymentApp;
            // this.brands = config.brands;

            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CONFIG_MIX_FAILED_V2', this.transactionId, 'method: constructor PaymentCardFormView.v2');
                throw error;
            }

            try {
                this.localeService = config.localeService ? config.localeService : (new LocaleService());
            } catch (error) {
                console.error('❌ Error inicializando LocaleService v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'LOCALE_SERVICE_INIT_FAILED_V2', this.transactionId, 'method: constructor PaymentCardFormView.v2');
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
                TrackerHelper.trackEventVariable('ERROR', 'WRAPPER_ELEMENT_NOT_FOUND_V2', this.transactionId, 'method: constructor PaymentCardFormView.v2');
                throw error;
            }

            this.fields = {};
            this.errors = {};
            this.fieldsSavedCard = {};
            this.errorsSavedCard = {};
            this.isValidGlobal = true;
            this.isValidGlobalMessage = '';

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
                TrackerHelper.trackEventVariable('ERROR', 'SNIPPETS_INIT_FAILED_V2', this.transactionId, 'method: constructor PaymentCardFormView.v2');
                throw error;
            }

            this.payDirect = config.payDirect;
            this.hidePayButton = config.hidePayButton === true;
            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_FORM_VIEW_V2_CONSTRUCTED', this.transactionId, 'method: constructor PaymentCardFormView.v2', { 
                payDirect: this.payDirect,
                mode: this.mode,
                coreVersion: this.coreVersion
            });
        } catch (error) {
            console.error('❌ Error crítico en constructor PaymentCardFormView v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_FORM_VIEW_V2_CONSTRUCTOR_FAILED', this.transactionId, 'method: constructor PaymentCardFormView.v2');
            throw error;
        }
    }
    getEl() {
        return this.formElement;
    }
    initializer() {
        if (this.payDirect) {
            if (this.mode == 'STANDAR' || this.mode == 'CAPTURE') {
                if (this.mode == 'CAPTURE') {
                    this.initBrowserSettingsField();
                }
            }
            this.initPayButton();
            this.initAuthenticationDisplayer();
            this.payButton.onPayDirect();
        }
        else {
            if (this.mode == 'STANDAR' || this.mode == 'CAPTURE' || this.mode == 'VALIDATE') {
                this.initCardListField();
                this.initCardNumberField();
                this.initExpirationDateField();
                this.initSecurityCodeField();
                this.initCardholderNameField();
                this.initSaveCardField();
                this.initInstallmentField();
                this.initDeferredInstallmentField();
                this.initCardViewer();
                if (this.mode == 'CAPTURE') {
                    this.initBrowserSettingsField();
                }
            }
            this.initPayButton();
            if (this.hidePayButton) {
                var sectionEl = DOMHelper.querySingleElement(this.getEl(), '[epago-container="section-card-button"]');
                if (sectionEl) {
                    sectionEl.style.display = 'none';
                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_BUTTON_SECTION_HIDDEN', this.transactionId, 'method: initializer PaymentCardFormView.v2');
                }
                DOMHelper.addClass(this.wrapper, 'hide-input-labels');
            }
            this.initErrorDisplayer();
            this.initSnackbarDisplayer();
            this.initIncompleteDataBanner();
            this.initResponseDisplayer();
            this.initAuthenticationDisplayer();
            this.initPaymentCardDisplayer();
            const cardholderNameStr = `${this.transaction.order.customer.name.trim()} ${this.transaction.order.customer.lastName.trim()}`;
            this.fields.cardholderName.setValue(cardholderNameStr.trim());
            this.cardDisplayer.setCardholderNameValue(cardholderNameStr.trim());
        }
    }
    initCardListField() {
        var me = this;
        let element = DOMHelper.querySingleElement(
            me.getEl(),
            me.config.selectors.cardListSection
        );
        DOMHelper.removeClass(element, 'visible');
        DOMHelper.removeClass(element, 'hidden');

        if (me.visualConfig['hide-save-card']) {
            DOMHelper.addClass(element, 'hidden');
        }
        if (me.visualConfig['always-tokenizable']) {
            DOMHelper.addClass(element, 'hidden');
        }
        else {
            me.cardList = new CardListFieldView_v2({
                paymentForm: me,
                listeners: {
                    change: function (select, value) {
                        me.clear();

                        me.select = select;
                        let mode = value == 'new-card' ? me.mode : 'PAYMENT-TOKEN';
                        me.paymentCardDisplayer.setVisualMode(mode);

                        if (value == 'PAYMENT') {
                            DOMHelper.removeAttribute(select, 'disabled');

                            me.paymentCardDisplayer.setBrands(me.transaction.settings.brands);
                            let installments = [], deferredInstallments = [];
                            me.afterInstallments(installments, deferredInstallments);
                        }
                        else {
                            DOMHelper.setAttribute(select, 'disabled', 'true');

                            var bin4 = select.options[select.selectedIndex].text.substring(0, 4);
                            var token = select.options[select.selectedIndex].value;
                            var dataBrands = me.cardList.getBrands(bin4);

                            me.selectedBrands = dataBrands;
                            me.cardDisplayer.setBrands(dataBrands);
                            if (me.fieldsSavedCard.securityCodeSavedCard) {
                                me.fieldsSavedCard.securityCodeSavedCard.resolveMaxLen(dataBrands);
                            }
                            me.getInstallmentsByBin(me.cardList.getBinRawValue());
                            me.resolveCardImage(me.cardList.getBrandRawValue());
                        }
                    },
                    validate: function (valid, message) {
                        if (!valid) {
                            me.errors.expirationDate = message;
                        } else {
                            me.errors.expirationDate = null;
                        }
                    }
                }
            });
            if (me.mode != 'VALIDATE') {
                me.getCardList();
            }
            DOMHelper.addClass(element, 'visible');
        }
    }
    resolveCardImage(brand) {
        var me = this;
        let element = DOMHelper.querySingleElement(
            me.getEl(),
            // me.config.selectors.cardListSection
            me.config.selectors.saveCardImage
        );

        if (brand) {
            let cardBrand = brand.toUpperCase();
            DOMHelper.addClass(element, cardBrand);
        }
        else {
            DOMHelper.removeClass(element, 'VISA');
            DOMHelper.removeClass(element, 'MSCD');
            DOMHelper.removeClass(element, 'AMEX');
            DOMHelper.removeClass(element, 'DINC');
        }

    }
    getCardList() {
        try {
            var me = this,
                documentType = me.transaction.order.customer.document.type,
                documentNumber = me.transaction.order.customer.document.number,
                customerIdentifier = me.transaction.order.customer.identifier,
                paymentMethod = me.processors[0].token;

            // Declarar variables en el scope correcto
            let headers = {};
            let url;
            var customerWalletString;

            try {
                customerWalletString = JSON.stringify(me.coreVersion == 1 ? { 'documentType': documentType, 'documentNumber': documentNumber, 'paymentMethod': paymentMethod } : { 'customer': customerIdentifier });

                if (me.authenticator) {
                    headers = { ...me.authenticator };
                }
                url = me.coreVersion == 1 ? EnvironmentHelper.getEnv().getCustomerEndpoint + customerIdentifier + '/cards' : EnvironmentHelper.getEnv().walletEndpoint + 'cards/retrieve';
                headers['transaction-id'] = me.transactionId;
                if (me.hashingPaymentApp) {
                    headers['signature'] = me.hashingPaymentApp;
                }
            } catch (error) {
                console.error('❌ Error preparando request de card list v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CARD_LIST_REQUEST_PREP_FAILED_V2', me.transactionId, 'method: getCardList PaymentCardFormView.v2');
                throw error;
            }

            if (customerIdentifier != null) {
                try {
                    AjaxHelper.request({
                        url: url,
                        method: 'POST',
                        headers: headers,
                        contentType: 'application/json',
                        body: customerWalletString,
                        callback: function (response, status) {
                            try {

                                var statusFound = [200, 201].find(element => element == status);
                                if (statusFound) {
                                    let cardList = [];
                                    if (response.success) {
                                        cardList = me.coreVersion == 1 ? response.data : response.data.result.cards;
                                        TrackerHelper.trackEventVariable('SUCCESS', 'CARD_LIST_PARSED_V2', me.transactionId, 'method: getCardList PaymentCardFormView.v2', {
                                            cardList: cardList,
                                            cardListLength: cardList ? cardList.length : 0
                                        });
                                    }
                                    else {
                                        console.error(response);
                                        TrackerHelper.trackEventVariable('ERROR', 'CARD_LIST_RESPONSE_NOT_SUCCESS_V2', me.transactionId, 'method: getCardList PaymentCardFormView.v2', {
                                            response: response
                                        });
                                    }

                                    try {
                                        me.afterCardList(cardList);
                                        TrackerHelper.trackEventVariable('SUCCESS', 'CARD_LIST_PROCESSED_V2', me.transactionId, 'method: getCardList PaymentCardFormView.v2');
                                    } catch (error) {
                                        console.error('❌ Error procesando card list v2:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'CARD_LIST_PROCESSING_FAILED_V2', me.transactionId, 'method: getCardList PaymentCardFormView.v2');
                                        throw error;
                                    }
                                }
                                else {
                                    console.error('ERROR.ORDER.CARD-SERVICE');
                                    TrackerHelper.trackEventVariable('ERROR', 'CARD_LIST_SERVICE_ERROR_V2', me.transactionId, 'method: getCardList PaymentCardFormView.v2',
                                        {
                                            response: response,
                                            status: status,
                                            error: 'Invalid status code'
                                        });
                                }
                            } catch (error) {
                                console.error('❌ Error en callback de getCardList v2:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'CARD_LIST_CALLBACK_ERROR_V2', me.transactionId, 'method: getCardList PaymentCardFormView.v2', {
                                    response: response,
                                    status: status,
                                    error: error.message || error
                                });
                                throw error;
                            }
                        }
                    });
                } catch (error) {
                    console.error('❌ Error enviando request de card list v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'CARD_LIST_REQUEST_FAILED_V2', me.transactionId, 'method: getCardList PaymentCardFormView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }
            } else {
                TrackerHelper.trackEventVariable('ERROR', 'CARD_LIST_NO_CUSTOMER_ID_V2', me.transactionId, 'method: getCardList PaymentCardFormView.v2', {
                    customerIdentifier: customerIdentifier
                });
            }
        } catch (error) {
            console.error('❌ Error crítico en getCardList v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'GET_CARD_LIST_FAILED_V2', this.transactionId, 'method: getCardList PaymentCardFormView.v2');
            throw error;
        }
    }
    afterCardList(cardList) {
        var me = this;
        me.cardList.setCardList(cardList);
    }
    initCardNumberField() {
        var me = this;
        var brands;
        if (this.mode == 'STANDAR' || this.mode == 'VALIDATE') {
            var transaction = me.transaction,
                settings = transaction.settings;
            brands = settings.brands;
        }

        if (this.mode == 'CAPTURE') {
            brands = this.brands.replace(/ /g, '').split(',');
        }

        me.fields.cardNumber = new CardNumberFieldView_v2({
            paymentForm: this,
            brands: brands,
            listeners: {
                focus: function () {
                    me.onCardNumberFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.cardNumber ? true : false, me.errors.cardNumber);
                },
                blur: function () {
                    me.onCardNumberFocus(false);
                    me.payButton.enableButton(false);
                    if (me.validateField('cardNumber') && me.mode != 'VALIDATE') {
                        me.getInstallmentsByBin(me.fields.cardNumber.getRawValue().slice(0, 6));
                    }
                    else {
                        if (!me.installments || me.installments.type !== 'FIXED') {
                            me.fields.installment.setInstallments(null);
                        }
                    }
                    me.payButton.enableButton(true);
                },
                change: function (input, value, dataBrands) {
                    me.selectedBrands = dataBrands;
                    me.cardDisplayer.setBrands(dataBrands);
                    me.cardDisplayer.setCardNumberValue(value);
                    if (me.fields.securityCode) {
                        me.fields.securityCode.resolveMaxLen(dataBrands);
                    }
                    me.cardDisplayer.setSecurityCodeValue(me.fields.securityCode.getRawValue());
                    var tooltipImgEl = me.getEl().querySelector('[epago-identifier="tooltip-securitycode-img"]');
                    if (tooltipImgEl) {
                        var isAmex = dataBrands && dataBrands.includes('AMEX');
                        if (isAmex) {
                            DOMHelper.addClass(tooltipImgEl, 'AMEX');
                        } else {
                            DOMHelper.removeClass(tooltipImgEl, 'AMEX');
                        }
                    }
                },
                validate: function (valid, message) {
                    if (!valid) {
                        me.errors.cardNumber = message;
                    } else {
                        me.errors.cardNumber = null;
                    }
                }
            }
        });
    }
    getInstallmentsByBin(bin) {
        try {
            var me = this;
            // fields = me.fields,
            // cardNumber = fields.cardNumber.getRawValue();
            // let bin = cardNumber.substring(0, 6);

            // Declarar variables en el scope correcto
            let headers = {};
            let url;
            var installmentData;
            var installmentDataString;

            try {
                installmentData = {
                    'bin': bin,
                    'paymentMethod': me.processors[0].token,
                    'amount': me.transaction.order.amount,
                }
                installmentDataString = JSON.stringify(installmentData);
                if (me.authenticator) {
                    headers = { ...me.authenticator };
                }
                url = EnvironmentHelper.getEnv().paymentEndpoint + 'installments';
                headers['protocol'] = 'APIKEY'
                headers['transaction-id'] = me.transactionId;
                TrackerHelper.trackEventVariable('INFO', 'INSTALLMENTS_REQUEST_PREP_SUCCESS_V2', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView.v2', {
                    url: url,
                    headers: headers,
                    installmentDataString: installmentDataString
                });
            } catch (error) {
                console.error('❌ Error preparando request de installments v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_REQUEST_PREP_FAILED_V2', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView.v2');
                throw error;
            }

            try {
                AjaxHelper.request({
                    url: url,
                    // method: 'GET',
                    method: 'POST',
                    headers: headers,
                    contentType: 'application/json',
                    body: installmentDataString,
                    callback: function (response, status) {
                        try {
                            let installments = [], deferredInstallments = [];
                            if (status == 200) {
                                me.isValidGlobal = true;
                                if (response.success) {
                                    installments = response.data.installments;
                                    deferredInstallments = response.data.deferredInstallments;
                                    // me.installments = installments;
                                } else {
                                    console.error(response);
                                    TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_RESPONSE_NOT_SUCCESS_V2', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView.v2', {
                                        response: response
                                    });
                                }
                                // me.afterInstallments(installments, deferredInstallments);
                            }
                            else if (status == 412) {
                                me.isValidGlobal = false;
                                try {
                                    me.snackbarDisplayer.setMessage(true, response.message.text);
                                    TrackerHelper.trackEventVariable('SUCCESS', 'INSTALLMENTS_VALIDATION_ERROR_SHOWN_V2', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView.v2', {
                                        response: response,
                                        message: response.message.text
                                    });
                                } catch (error) {
                                    console.error('❌ Error mostrando mensaje de validación v2:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_VALIDATION_MESSAGE_FAILED_V2', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView.v2');
                                    throw error;
                                }
                            }
                            else {
                                console.error('ERROR.ORDER.INSTALLMENTS-SERVICE');
                                TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_SERVICE_ERROR_V2', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView.v2', {
                                    response: response,
                                    status: status,
                                    error: 'Invalid status code'
                                });
                            }

                            try {
                                me.afterInstallments(installments, deferredInstallments);
                            } catch (error) {
                                console.error('❌ Error procesando installments v2:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_PROCESSING_FAILED_V2', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView.v2',
                                    {
                                        error: error.message || error
                                    }
                                );
                                throw error;
                            }
                        } catch (error) {
                            console.error('❌ Error en callback de getInstallmentsByBin v2:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_CALLBACK_ERROR_V2', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView.v2', {
                                response: response,
                                status: status,
                                error: error.message || error
                            });
                            throw error;
                        }
                    }
                });
            } catch (error) {
                console.error('❌ Error enviando request de installments v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_REQUEST_FAILED_V2', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView.v2', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en getInstallmentsByBin v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'GET_INSTALLMENTS_BY_BIN_FAILED_V2', this.transactionId, 'method: getInstallmentsByBin PaymentCardFormView.v2', {
                error: error.message || error
            });
            throw error;
        }
    }
    afterInstallments(installments, deferredInstallments) {
        var me = this;

        // Si las cuotas vienen de VTEX (type: 'FIXED') y son mayores a 0, usarlas
        if (me.installments && me.installments.type === 'FIXED') {
            const fixedNumber = parseInt(String(me.installments.number ?? '').trim(), 10);
            const fixedDeferred = parseInt(String(me.installments.deferred ?? '').trim(), 10);
            const hasFixedInstallments = fixedNumber > 0;
            const hasFixedDeferred = fixedDeferred > 0;

            if (hasFixedInstallments || hasFixedDeferred) {
                if (hasFixedInstallments && hasFixedDeferred) {
                    me.fields.installment.show();
                    me.fields.deferredInstallment.show();
                } else if (hasFixedInstallments) {
                    me.fields.installment.showFull();
                    me.fields.deferredInstallment.hide();
                } else {
                    me.fields.installment.hide();
                    me.fields.deferredInstallment.showFull();
                }
                return;
            }
            me.fields.installment.setInstallments([]);
            me.fields.deferredInstallment.setInstallments([]);
            me.fields.installment.hide();
            me.fields.deferredInstallment.hide();
            return;
        }

        me.fields.installment.setInstallments(installments);
        me.fields.deferredInstallment.setInstallments(deferredInstallments);

        if (installments.length > 0 && deferredInstallments.length > 0) {
            me.fields.installment.show();
            me.fields.deferredInstallment.show();
        }
        else if (installments.length > 0 && deferredInstallments.length == 0) {
            me.fields.installment.showFull();
            me.fields.deferredInstallment.hide();
        }
        else if (installments.length == 0 && deferredInstallments.length > 0) {
            me.fields.installment.hide();
            me.fields.deferredInstallment.showFull();
        }
        else {
            me.fields.installment.hide();
            me.fields.deferredInstallment.hide();
        }
    }
    initExpirationDateField() {
        var me = this;
        this.fields.expirationDate = new ExpirationDateFieldView_v2({
            paymentForm: this,
            listeners: {
                focus: function () {
                    me.onExpirationDateFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.expirationDate ? true : false, me.errors.expirationDate);
                },
                blur: function () {
                    me.onExpirationDateFocus(false);
                    me.validateField('expirationDate');
                },
                change: function (input, value) {
                    me.cardDisplayer.setExpirationDateValue(value);
                },
                validate: function (valid, message) {
                    if (!valid) {
                        me.errors.expirationDate = message;
                    } else {
                        me.errors.expirationDate = null;
                    }
                }
            }
        });
    }
    initSecurityCodeField() {
        var me = this;
        this.fields.securityCode = new SecurityCodeFieldView_v2({
            paymentForm: this,
            listeners: {
                focus: function () {
                    me.onSecurityCodeFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.securityCode ? true : false, me.errors.securityCode);
                },
                blur: function () {
                    me.onSecurityCodeFocus(false);
                    me.validateField('securityCode');
                },
                change: function (input, value) {
                    me.cardDisplayer.setSecurityCodeValue(value);
                },
                validate: function (valid, message) {
                    if (!valid) {
                        me.errors.securityCode = message;
                    } else {
                        me.errors.securityCode = null;
                    }
                }
            }
        });
    }
    initCardholderNameField() {
        var me = this;
        this.fields.cardholderName = new CardholderNameFieldView_v2({
            paymentForm: this,
            listeners: {
                focus: function () {
                    me.onCardholderNameFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.cardholderName ? true : false, me.errors.cardholderName);
                },
                blur: function () {
                    me.onCardholderNameFocus(false);
                    me.validateField('cardholderName');
                },
                change: function (input, value) {
                    me.cardDisplayer.setCardholderNameValue(value);
                },
                validate: function (valid, message) {
                    if (!valid) {
                        me.errors.cardholderName = message;
                    } else {
                        me.errors.cardholderName = null;
                    }
                }
            }
        });
        if (this.transaction.features && this.transaction.features.readonlyFields && this.transaction.features.readonlyFields.includes('cardholderName')) {
            this.fields.cardholderName.setReadonly();
        }
    }
    initInstallmentField() {
        var me = this;
        this.fields.installment = new InstallmentFieldView_v2({
            paymentForm: this,
            listeners: {
                focus: function () {
                    // me.onCardholderNameFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.cardholderName ? true : false, me.errors.cardholderName);
                },
                blur: function () {
                    // me.onCardholderNameFocus(false);
                    me.validateField('installment');
                },
                change: function (input, value) {
                    // me.cardDisplayer.setCardholderNameValue(value);
                },
                validate: function (valid, message) {
                    if (!valid) {
                        me.errors.installment = message;
                    } else {
                        me.errors.installment = null;
                    }
                }
            }
        });
    }
    initDeferredInstallmentField() {
        var me = this;
        this.fields.deferredInstallment = new DeferredInstallmentFieldView_v2({
            paymentForm: this,
            listeners: {
                focus: function () {
                    // me.onCardholderNameFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.cardholderName ? true : false, me.errors.cardholderName);
                },
                blur: function () {
                    // me.onCardholderNameFocus(false);
                    me.validateField('deferredInstallment');
                },
                change: function (input, value) {
                    // me.cardDisplayer.setCardholderNameValue(value);
                },
                validate: function (valid, message) {
                    if (!valid) {
                        me.errors.deferredInstallment = message;
                    } else {
                        me.errors.deferredInstallment = null;
                    }
                }
            }
        });
    }
    initSaveCardField() {
        var me = this;
        let element = DOMHelper.querySingleElement(
            me.getEl(),
            me.config.selectors.saveCardSection
        );
        DOMHelper.removeClass(element, 'visible');
        DOMHelper.removeClass(element, 'hidden');

        if (me.visualConfig['hide-save-card']) {
            DOMHelper.addClass(element, 'hidden');
        }
        if (me.visualConfig['always-tokenizable']) {
            DOMHelper.addClass(element, 'hidden');
        }
        else {
            me.fields.saveCard = new SaveCardFieldView({
                paymentForm: me,
                listeners: {
                    blur: function () {
                        // me.onCardholderNameFocus(false);
                        me.validateField('saveCard');
                    },
                    change: function (input, value) {
                        // me.cardDisplayer.setCardholderNameValue(value);
                    },
                    validate: function (valid, message) {
                        if (!valid) {
                            me.errors.saveCard = message;
                        } else {
                            me.errors.saveCard = null;
                        }
                    }
                }
            });
            DOMHelper.addClass(element, 'visible');
        }
    }
    initBrowserSettingsField() {
        var me = this;
        me.fields.browserSettings = new BrowserSettingsFieldView({
            paymentForm: this,
        });
    }
    initCardViewer() {
        var me = this;
        var brands;
        if (this.mode == 'STANDAR' || this.mode == 'VALIDATE') {
            var transaction = me.transaction,
                settings = transaction.settings;
            brands = settings.brands;
        }
        if (this.mode == 'CAPTURE') {
            brands = this.brands.replace(/ /g, '').split(',');
        }

        this.cardDisplayer = new CardDisplayerView({
            paymentForm: this,
            brands: brands
        });
    }
    initErrorDisplayer() {
        var me = this;
        this.errorDisplayer = new ErrorDisplayerView({
            paymentForm: me
        });
    }
    initSnackbarDisplayer() {
        var me = this;
        this.snackbarDisplayer = new SnackbarDisplayerView({
            paymentForm: me
        });
    }
    initIncompleteDataBanner() {
        var me = this;
        // El banner ya está en el HTML del template
        var banner = me.getEl().querySelector('[epago-identifier=incomplete-data-banner]');
        if (banner) {
            me._incompleteDataBanner = banner;
        }
    }
    showIncompleteDataBanner() {
        if (this._incompleteDataBanner) {
            var me = this;
            this._incompleteDataBanner.style.display = 'flex';
            // Ocultar automáticamente después de 2 segundos
            clearTimeout(this._bannerTimeout);
            this._bannerTimeout = setTimeout(function() {
                me.hideIncompleteDataBanner();
            }, 1000);
        }
    }
    hideIncompleteDataBanner() {
        if (this._incompleteDataBanner) {
            this._incompleteDataBanner.style.display = 'none';
        }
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
    initAuthenticationDisplayer() {
        var me = this;
        me.authenticationDisplayer = new AuthenticationDisplayerView({
            paymentForm: me,
            listeners: {
                doCloseAuthentication: function () {
                    // console.log('Quita frame y lo que falte');
                    me.modalLayer.hide();
                }
            }
        });
    }
    initPaymentCardDisplayer() {
        var me = this;
        me.paymentCardDisplayer = new PaymentCardDisplayerView_v2({
            paymentForm: me,
            listeners: {
                doBackAction: function () {
                    me.backToNewCard();
                },
                doDeleteAction: function () {
                    me.deleteCard();
                },
                doEyeAction: function () {
                    me.inputCVV2 = DOMHelper.querySingleElement(me.wrapper, '[epago-identifier=security-code]');
                    me.eyeIcon = DOMHelper.querySingleElement(me.wrapper, '[epago-identifier=eye-icon]');
                    me.showHideCVV2(me.inputCVV2, me.eyeIcon);
                },
                doEyeSavedCardAction: function () {
                    me.inputCVV2 = DOMHelper.querySingleElement(me.wrapper, '[epago-identifier=security-code-savedcard]');
                    me.eyeIcon = DOMHelper.querySingleElement(me.wrapper, '[epago-identifier=eye-icon-savedcard]');
                    me.showHideCVV2(me.inputCVV2, me.eyeIcon);
                }
            }
        });
        me.paymentCardDisplayer.setVisualMode(me.mode);
        me.paymentCardDisplayer.show();
    }
    backToNewCard() {
        var me = this;
        me.paymentCardDisplayer.setVisualMode(me.mode);

        let element = DOMHelper.querySingleElement(
            me.getEl(),
            me.config.selectors.cardListSection
        );
        DOMHelper.removeClass(element, 'visible');
        DOMHelper.removeClass(element, 'hidden');

        DOMHelper.removeAttribute(me.select, 'disabled');

        me.clear();
        me.paymentCardDisplayer.setBrands(me.transaction.settings.brands);
        let installments = [], deferredInstallments = [];
        me.afterInstallments(installments, deferredInstallments);

        // me.getCardList();
        me.select.options.selectedIndex = 0;
        DOMHelper.addClass(element, 'visible');

        me.fields.cardNumber.resolveBrandImage(null);
    }
    clear() {
        var me = this;
        me.paymentCardDisplayer.clear(me.paymentCardDisplayer);
        me.fields.cardNumber.clear();
        me.fields.cardholderName.clear();
        me.fields.expirationDate.clear();
        me.fields.securityCode.clear();
        // me.fieldsSavedCard.securityCodeSavedCard.clear();
    }
    showHideCVV2(inputCVV2, eyeIcon) {
        // this.inputCVV2 = DOMHelper.querySingleElement(this.wrapper, '[epago-identifier=security-code]');
        // this.eyeIcon = DOMHelper.querySingleElement(this.wrapper, '[epago-identifier=eye-icon]');

        if (inputCVV2.type === 'password') {
            inputCVV2.setAttribute('type', 'text');
            DOMHelper.removeClass(eyeIcon, 'close');
            DOMHelper.addClass(eyeIcon, 'open');
        }
        else {
            inputCVV2.setAttribute('type', 'password');
            DOMHelper.removeClass(eyeIcon, 'open');
            DOMHelper.addClass(eyeIcon, 'close');
        }
    }
    deleteCard() {
        try {
            var me = this,
                cardToken = me.cardList.getTokenRawValue(),
                customerIdentifier = me.transaction.order.customer.identifier;

            // Declarar variables en el scope correcto
            let headers = {};
            let url;

            try {
                if (me.authenticator) {
                    headers = { ...me.authenticator };
                }
                url = me.coreVersion == 1 ? EnvironmentHelper.getEnv().getCustomerEndpoint + customerIdentifier + '/cards/' + cardToken : EnvironmentHelper.getEnv().walletEndpoint + 'cards/delete/' + cardToken;
                headers['transaction-id'] = me.transactionId;
                if (me.hashingPaymentApp) {
                    headers['signature'] = me.hashingPaymentApp;
                }
            } catch (error) {
                console.error('❌ Error preparando request de delete card v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'DELETE_CARD_REQUEST_PREP_FAILED_V2', me.transactionId, 'method: deleteCard');
                throw error;
            }

            try {
                AjaxHelper.request({
                    url: url,
                    method: 'DELETE',
                    headers: headers,
                    contentType: 'application/json',
                    callback: function (response, status) {
                        try {

                            var statusFound = [200, 201].find(element => element == status);
                            if (statusFound) {
                                if (response.success && (response.data?.accepted || response.data?.action == 'DELETED')) {
                                    try {
                                        me.afterDeleteCard(cardToken);
                                        TrackerHelper.trackEventVariable('SUCCESS', 'CARD_DELETE_PROCESSED_V2', me.transactionId, 'method: deleteCard');
                                    } catch (error) {
                                        console.error('❌ Error procesando delete card v2:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'CARD_DELETE_PROCESSING_FAILED_V2', me.transactionId, 'method: deleteCard');
                                        throw error;
                                    }
                                }
                                else {
                                    console.error(response);
                                    TrackerHelper.trackEventVariable('ERROR', 'CARD_DELETE_RESPONSE_NOT_SUCCESS_V2', me.transactionId, 'method: deleteCard', {
                                        response: response
                                    });
                                }
                            }
                            else {
                                console.error('ERROR.ORDER.CARD-DELETE-SERVICE');
                                TrackerHelper.trackEventVariable('ERROR', 'CARD_DELETE_SERVICE_ERROR_V2', me.transactionId, 'method: deleteCard PaymentCardFormView.v2', {
                                    response: response,
                                    status: status,
                                    error: 'Invalid status code'
                                });
                            }
                        } catch (error) {
                            console.error('❌ Error en callback de deleteCard v2:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'DELETE_CARD_CALLBACK_ERROR_V2', me.transactionId, 'method: deleteCard PaymentCardFormView.v2', {
                                response: response,
                                status: status,
                                error: error.message || error
                            });
                            throw error;
                        }
                    }
                });
                TrackerHelper.trackEventVariable('SUCCESS', 'DELETE_CARD_REQUEST_SENT_V2', me.transactionId, 'method: deleteCard PaymentCardFormView.v2');
            } catch (error) {
                console.error('❌ Error enviando request de delete card v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'DELETE_CARD_REQUEST_FAILED_V2', me.transactionId, 'method: deleteCard PaymentCardFormView.v2', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en deleteCard v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'DELETE_CARD_FAILED_V2', this.transactionId, 'method: deleteCard');
            throw error;
        }
    }
    afterDeleteCard(token) {
        var me = this;
        // me.cardList.setCardList(cardList);
        me.cardList.deleteCard(token);
    }
    initPayButton() {
        var me = this;
        me.payButton = new PayCardButtonView_v2({
            processorFeatures: this.processorFeatures,
            mode: this.mode,
            transactionId: this.transactionId,
            coreVersion: this.coreVersion,
            threedsVersion: this.threedsVersion,
            payDirect: this.payDirect,
            paymentForm: me,
            authenticator: this.authenticator,
            identifierOrder: this.identifierOrder,
            hashingPaymentApp: this.hashingPaymentApp,
            listeners: {
                response: function (responseData, paymentMethod) {
                    var messageType = 'error';
                    var messageText = responseData.message.text;
                    if (responseData.success) {
                        // messageText = responseData.result && responseData.result.message ? responseData.result.message : responseData.data.message;
                        messageText = responseData.result?.message ? responseData.result.message : responseData.data.message;
                        // if (responseData.data && responseData.data.processor && responseData.data.processor.result && responseData.data.processor.result.accepted) {
                        if (responseData.data?.processor?.result && responseData.data?.processor?.result?.accepted) {
                            messageType = 'success';
                        }
                        // else if (responseData.data && responseData.data.processor && responseData.data.processor.result && !responseData.data.processor.result.accepted) {
                        else if (responseData.data?.processor?.result && !responseData.data.processor.result.accepted) {
                            messageType = 'warning';
                        }
                    }
                    console.log('responseData', responseData);

                    // Ocultar todos los loadings del SDK cuando se complete el proceso (éxito o error)
                    if (me.loadingMask) {
                        me.loadingMask.hide();
                    }
                    if (me.loadingMaskFull) {
                        me.loadingMaskFull.hide();
                    }

                    if (!me.payDirect) {
                        me.responseDisplayer.setPaymentMethod(paymentMethod);
                        me.responseDisplayer.show(messageType, messageText, me.transaction, responseData.data.processor);

                        // Emitir evento al parent para cerrar el loading externo
                        if (window.parent) {
                            window.parent.postMessage('epago.payment-completed', '*');
                        }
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
                        responseListener['message'] = responseData['message'];
                        if (responseData['success']) {
                            responseListener['data'] = {
                                'order': me.transaction.order,
                                'payment': responseData['data']['processor']['payment'],
                                'result': responseData['data']['processor']['result']
                            }
                            responseListener['data']['order']['uniqueIdentifier'] = responseData['data']['processor']['order']['uniqueIdentifier'];
                            responseListener['data']['order']['entity'] = responseData['data']['processor']['order']['entity'];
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
    onCardNumberFocus(state) {
        if (this.cardDisplayer) {
            this.cardDisplayer.selectCardNumber(state);
        }

    }
    onExpirationDateFocus(state) {
        if (this.cardDisplayer) {
            this.cardDisplayer.selectExpirationDate(state);
        }
    }
    onSecurityCodeFocus(state) {
        if (this.cardDisplayer) {
            this.cardDisplayer.selectSecurityCode(state);
        }
    }
    onCardholderNameFocus(state) {
        if (this.cardDisplayer) {
            this.cardDisplayer.selectCardholderName(state);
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
        // Suprimir texto de error — solo borde rojo via CSS invalid-field
        this.fields[fieldAttrName].getErrorDisplayer().setMessage(false, null);
        // Solo marcar borde rojo si el usuario ya intentó pagar
        if (!this._payAttempted && fieldItem && fieldItem.container) {
            fieldItem.container.classList.remove('invalid-field');
        }
        return isValid;
    }
    validate() {
        this._payAttempted = true;
        let isValid = true;

        if (this.payDirect) {
            if (!this.validatePaymentMethod()) {
                throw ErrorHelper.getErrorMessage('FORM.INPUTS.VALIDATOR.PAYMENTMETHOD.ERROR');
            }
            if (!this.validateToken()) {
                throw ErrorHelper.getErrorMessage('FORM.INPUTS.VALIDATOR.TOKEN.ERROR');
            }
        }
        else {
            switch (this.paymentCardDisplayer.visualMode) {
                case 'VALIDATE':
                    let validateFields = {};
                    validateFields.cardNumber = this.fields.cardNumber;
                    validateFields.cardholderName = this.fields.cardholderName;
                    validateFields.expirationDate = this.fields.expirationDate;
                    validateFields.securityCode = this.fields.securityCode;
                    for (var fieldAttrName in validateFields) {
                        isValid = this.validateField(fieldAttrName) && isValid;
                    }
                    break;
                case 'PAYMENT-TOKEN':
                    let paymentTokenFields = {};
                    paymentTokenFields.securityCode = this.fields.securityCode;
                    paymentTokenFields.installment = this.fields.installment;
                    paymentTokenFields.deferredInstallment = this.fields.deferredInstallment;
                    for (var fieldAttrName in paymentTokenFields) {
                        isValid = this.validateField(fieldAttrName) && isValid;
                    }
                    break;
                default: // PAYMENT
                    let paymentFields = {};
                    paymentFields = Object.assign(paymentFields, this.fields);
                    for (var fieldAttrName in paymentFields) {
                        isValid = this.validateField(fieldAttrName) && isValid;
                    }
            }
        }
        // Mostrar u ocultar banner "Datos incompletos"
        if (!isValid) {
            this.showIncompleteDataBanner();
        } else {
            this.hideIncompleteDataBanner();
        }
        return isValid;
    }
    validatePaymentMethod() {
        var me = this,
            isValid = true,
            paymentMethod = me.transaction?.payment?.paymentMethod ? me.transaction?.payment?.paymentMethod : null;
        isValid = paymentMethod && isValid;
        return isValid;
    }
    validateToken() {
        var me = this,
            isValid = true,
            tokenIdentifier = me.transaction?.payment?.token?.identifier ? me.transaction?.payment?.token?.identifier : null;
        isValid = tokenIdentifier && isValid;
        return isValid;
    }

    getPaymentType() {
        try {
            var me = this,
                fields = me.fields,
                cardNumber = fields.cardNumber.getRawValue(),
                securityCode = fields.securityCode.getRawValue(),
                expirationDate = fields.expirationDate.getRawValue(),
                cardholderName = fields.cardholderName.getRawValue(),
                installment = fields.installment.getRawValue(),
                deferredInstallment = fields.deferredInstallment.getRawValue();

            // Validar que processors existe y tiene al menos un elemento
            if (!this.processors || !Array.isArray(this.processors) || this.processors.length === 0) {
                const error = new Error('No hay processors válidos disponibles para obtener el tipo de pago');
                console.error('❌ Error en getPaymentType:', error);
                TrackerHelper.trackEventVariable('ERROR', 'GET_PAYMENT_TYPE_NO_PROCESSORS', this.transactionId, 'method: getPaymentType PaymentCardFormView.v2', {
                    hasProcessors: !!this.processors,
                    processorsLength: this.processors ? this.processors.length : 0
                });
                throw error;
            }

            // Validar que el primer processor tiene token
            if (!this.processors[0] || !this.processors[0].token) {
                const error = new Error('El processor no tiene un token válido');
                console.error('❌ Error en getPaymentType:', error);
                TrackerHelper.trackEventVariable('ERROR', 'GET_PAYMENT_TYPE_NO_TOKEN', this.transactionId, 'method: getPaymentType PaymentCardFormView.v2', {
                    hasFirstProcessor: !!this.processors[0],
                    hasToken: this.processors[0] ? !!this.processors[0].token : false
                });
                throw error;
            }

            var payment = new PaymentPaymentType({
                "paymentMethod": this.processors[0].token,
                "card": {
                    "number": cardNumber,
                    "security": securityCode,
                    "expiryDate": expirationDate,
                    "encryptedNumber": window._epago_enc_pan || null,
                    "encryptedSecurity": window._epago_enc_cvv || null,
                },
                "cardholder": {
                    "name": cardholderName
                },
                "installment": {
                    "installment": installment,
                    "deferredInstallment": deferredInstallment
                }
            })
            return payment;
        } catch (error) {
            console.error('❌ Error crítico en getPaymentType:', error);
            TrackerHelper.trackEventVariable('ERROR', 'GET_PAYMENT_TYPE_FAILED', this.transactionId, 'method: getPaymentType PaymentCardFormView.v2', {
                error: error.message || error
            });
            throw error;
        }
    }
    getPaymentTokenType() {
        try {
            var me = this;

            // Validar que processors existe y tiene al menos un elemento
            if (!me.processors || !Array.isArray(me.processors) || me.processors.length === 0) {
                const error = new Error('No hay processors válidos disponibles para obtener el tipo de pago token');
                console.error('❌ Error en getPaymentTokenType:', error);
                TrackerHelper.trackEventVariable('ERROR', 'GET_PAYMENT_TOKEN_TYPE_NO_PROCESSORS', this.transactionId, 'method: getPaymentTokenType PaymentCardFormView.v2', {
                    hasProcessors: !!me.processors,
                    processorsLength: me.processors ? me.processors.length : 0
                });
                throw error;
            }

            // Validar que el primer processor tiene token
            if (!me.processors[0] || !me.processors[0].token) {
                const error = new Error('El processor no tiene un token válido para payment token type');
                console.error('❌ Error en getPaymentTokenType:', error);
                TrackerHelper.trackEventVariable('ERROR', 'GET_PAYMENT_TOKEN_TYPE_NO_TOKEN', this.transactionId, 'method: getPaymentTokenType PaymentCardFormView.v2', {
                    hasFirstProcessor: !!me.processors[0],
                    hasToken: me.processors[0] ? !!me.processors[0].token : false
                });
                throw error;
            }

            var paymentMethod = me.processors[0].token,
                token = this.payDirect ? me.transaction.payment.token.identifier : me.cardList.getTokenRawValue(),
                bin = this.payDirect ? me.transaction.payment.token.bin : me.cardList.getBinRawValue(),
                lastPan = this.payDirect ? me.transaction.payment.token.lastPan : me.cardList.getLastPanRawValue(),
                brand = this.payDirect ? me.transaction.payment.token.brand : me.cardList?.getBrandRawValue(),
                // securityCode = this.payDirect ? me.transaction.payment.token.security : me.fieldsSavedCard.securityCodeSavedCard.getRawValue(),
                securityCode = this.payDirect ? me.transaction.payment.token.security : me.fields.securityCode.getRawValue(),
                installment = this.payDirect ? "0" : me.fields.installment.getRawValue(),
                deferredInstallment = this.payDirect ? "0" : me.fields.deferredInstallment.getRawValue();

            var payment = new PaymentPaymentType({
                "paymentMethod": paymentMethod,
                "token": {
                    "identifier": token,
                    "security": securityCode,
                    "bin": bin,
                    "lastPan": lastPan,
                    "brand": brand,
                },
                "installment": {
                    "installment": installment,
                    "deferredInstallment": deferredInstallment
                }
            })
            console.log('payment', payment);
            return payment;
        } catch (error) {
            console.error('❌ Error crítico en getPaymentTokenType:', error);
            TrackerHelper.trackEventVariable('ERROR', 'GET_PAYMENT_TOKEN_TYPE_FAILED', this.transactionId, 'method: getPaymentTokenType PaymentCardFormView.v2', {
                error: error.message || error
            });
            throw error;
        }
    }
    startAuthentication(authenticationRequest) {
        var me = this;
        me.payButton.startAuthentication(authenticationRequest);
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
            TrackerHelper.trackEventVariable('SUCCESS', 'TRIGGER_PAY_CALLED', this.transactionId, 'method: triggerPay PaymentCardFormView.v2');
        } catch (error) {
            console.error('❌ Error en triggerPay:', error);
            TrackerHelper.trackEventVariable('ERROR', 'TRIGGER_PAY_FAILED', this.transactionId, 'method: triggerPay PaymentCardFormView.v2');
            throw error;
        }
    }
}

const DEFAULT_CONFIG = {
    selectors: {
        paymentWrapper: '[epago-identifier=payment-wrapper]',
        cardListSection: '[epago-container=section-form-cardlist]',
        saveCardSection: '[epago-container=section-form-savecard]',
        selectCardList: '[epago-identifier=card-list]',
        saveCardImage: '[epago-identifier=image-savecard-number]',
     }
}

