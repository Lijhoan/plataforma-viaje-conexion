import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import LocaleService from "../../locale/LocaleService";
import CardNumberFieldView from "../field/CardNumberFieldView";
import ExpirationDateFieldView from "../field/ExpirationDateFieldView";
import SecurityCodeFieldView from "../field/SecurityCodeFieldView";
import CardholderNameFieldView from "../field/CardholderNameFieldView";
import AliasFieldView from "../field/AliasFieldView";
import CardDisplayerView from "../displayer/CardDisplayerView";
import ErrorDisplayerView from "../displayer/ErrorDisplayerView";
import LoadingMaskSnippet from "../../snippet/LoadingMaskSnippet";
import ResponseDisplayerView from "../displayer/ResponseDisplayerView";
import PaymentPaymentType from "../../types/PaymentPaymentType";
import AuthenticationDisplayerView from "../displayer/AuthenticationDisplayerView";
import ModalLayerSnippet from "../../snippet/ModalLayerSnippet";
import BrowserSettingsFieldView from "../field/BrowserSettingsFieldView";
import PaymentCardDisplayerView from "../displayer/PaymentCardDisplayerView";
import SecurityCodeFieldSavedCardView from "../field/SecurityCodeFieldSavedCardView";
import CardListFieldView from "../field/CardListFieldView";
import PayCardButtonView from "../button/PayCardButtonView";
import EnvironmentHelper from "../../helpers/EnvironmentHelper";
import AjaxHelper from "../../helpers/AjaxHelper";
import InstallmentFieldView from "../field/InstallmentFieldView";
import SaveCardFieldView from "../field/SaveCardFieldView";
import DeferredInstallmentFieldView from "../field/DeferredInstallmentFieldView";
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
            this.divideloConfig = config.divideloConfig;
            this.hashingPaymentApp = config.hashingPaymentApp;
            this.hidePayButton = config.hidePayButton === true;
            // this.brands = config.brands;

            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CONFIG_MIX_FAILED', this.transactionId, 'method: constructor');
                throw error;
            }

            try {
                this.localeService = config.localeService ? config.localeService : (new LocaleService());
            } catch (error) {
                console.error('❌ Error inicializando LocaleService:', error);
                TrackerHelper.trackEventVariable('ERROR', 'LOCALE_SERVICE_INIT_FAILED', this.transactionId, 'method: constructor');
                throw error;
            }

            this.transaction = config.transaction;
            this.installments = config.installments;
            this.authenticator = config.authenticator;
            this.formElement = config.el;
            this.listeners = config.listeners;
            this.identifierOrder = config.identifierOrder;
            this.hashingPaymentApp = config.hashingPaymentApp;
            if (config.maxWaitTimer) {
                this.maxWaitTimer = config.maxWaitTimer;
            }
            this.authenticationClosed = false;

            try {
                this.wrapper = DOMHelper.querySingleElement(this.formElement, this.config.selectors.paymentWrapper);
            } catch (error) {
                console.error('❌ Error encontrando wrapper element:', error);
                TrackerHelper.trackEventVariable('ERROR', 'WRAPPER_ELEMENT_NOT_FOUND', this.transactionId, 'method: constructor');
                throw error;
            }

            this.fields = {};
            this.errors = {};
            this.fieldsSavedCard = {};
            this.errorsSavedCard = {};
            this.isValidGlobal = true;
            this.isValidGlobalMessage = '';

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
                TrackerHelper.trackEventVariable('ERROR', 'SNIPPETS_INIT_FAILED', this.transactionId, 'method: constructor');
                throw error;
            }

        } catch (error) {
            console.error('❌ Error crítico en constructor PaymentCardFormView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_FORM_VIEW_CONSTRUCTOR_FAILED', this.transactionId, 'method: constructor');
            throw error;
        }
    }
    getEl() {
        return this.formElement;
    }
    initializer() {
        if (this.mode == 'STANDAR' || this.mode == 'CAPTURE') {
            var isIntegrationMode1 = this.transaction.order.integrationMode === 1 || this.transaction.order.integrationMode === "1" || String(this.transaction.order.integrationMode).toLowerCase() === "1";

            let cardListElement = DOMHelper.querySingleElement(
                this.getEl(),
                this.config.selectors.cardListSection
            );
            if (cardListElement) {
                if (isIntegrationMode1) {
                    DOMHelper.addClass(cardListElement, 'hidden');
                    DOMHelper.removeClass(cardListElement, 'visible');
                    cardListElement.style.display = 'none';
                } else {
                    this.initCardListField();
                }
            }

            let aliasElement = DOMHelper.querySingleElement(
                this.getEl(),
                '[epago-container=section-form-alias]'
            );
            if (aliasElement) {
                if (isIntegrationMode1) {
                    DOMHelper.removeClass(aliasElement, 'hidden');
                    DOMHelper.addClass(aliasElement, 'visible');
                    aliasElement.style.display = '';
                } else {
                    DOMHelper.addClass(aliasElement, 'hidden');
                    DOMHelper.removeClass(aliasElement, 'visible');
                    aliasElement.style.display = 'none';
                }
            }

            this.initCardNumberField();
            this.initExpirationDateField();
            this.initSecurityCodeField();
            this.initSecurityCodeFieldSavedCard();

            if (isIntegrationMode1) {
                this.initAliasField();
            }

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
                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_BUTTON_SECTION_HIDDEN_V1', this.transactionId, 'method: initializer PaymentCardFormView');
                }
                DOMHelper.addClass(this.wrapper, 'hide-input-labels');
            }
        this.initErrorDisplayer();
        this.initSnackbarDisplayer();
        this.initIncompleteDataBanner();
        this.initResponseDisplayer();
        this.initAuthenticationDisplayer();
        this.initPaymentCardDisplayer();

        var isIntegrationMode1 = this.transaction.order.integrationMode === 1 || this.transaction.order.integrationMode === "1" || String(this.transaction.order.integrationMode).toLowerCase() === "1";
        if (isIntegrationMode1) {
            if (this.paymentCardDisplayer) {
                if (!this.paymentCardDisplayer.isNewCard) {
                    this.paymentCardDisplayer.setIsNewCard(true);
                } else {
                    var formContainerEl = DOMHelper.querySingleElement(this.getEl(), '[epago-identifier=epago-body]');
                    if (formContainerEl) {
                        DOMHelper.removeClass(formContainerEl, 'saved-card');
                        DOMHelper.addClass(formContainerEl, 'new-card');
                    }
                }
            }
        }

        const cardholderNameStr = `${this.transaction.order.customer.name.trim()} ${this.transaction.order.customer.lastName.trim()}`;
        this.fields.cardholderName.setValue(cardholderNameStr.trim());
    }
    initCardListField() {
        var me = this;

        // Si es integrationMode 1, no inicializar el cardListField
        if (me.transaction.order.integrationMode === 1 || me.transaction.order.integrationMode === "1") {
            return;
        }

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
            me.cardList = new CardListFieldView({
                paymentForm: me,
                listeners: {
                    change: function (select, value) {
                        // me.cardDisplayer.setExpirationDateValue(value);
                        // if (selectSavedCard === 'new-card') {

                        var isNewCard = value == 'new-card' ? true : false;
                        me.paymentCardDisplayer.setIsNewCard(isNewCard);

                        TrackerHelper.trackEvent('CHANGE_ON_CARD_LIST', null, { from: 'change', card_list: value, isNewCard: isNewCard });

                        if (isNewCard) {
                            // me.setIsNewCard(isNewCard);
                            me.paymentCardDisplayer.setBrands(me.transaction.settings.brands);
                            let installments = [], deferredInstallments = [];
                            me.afterInstallments(installments, deferredInstallments);
                        }
                        else {
                            var bin4 = select.options[select.selectedIndex].text.substring(0, 4);
                            var token = select.options[select.selectedIndex].value;
                            var dataBrands = me.cardList.getBrands(bin4);

                            me.selectedBrands = dataBrands;
                            me.cardDisplayer.setBrands(dataBrands);
                            // me.cardDisplayer.setCardNumberValue(value);
                            if (me.fieldsSavedCard.securityCodeSavedCard) {
                                me.fieldsSavedCard.securityCodeSavedCard.resolveMaxLen(dataBrands);
                            }
                            me.getInstallmentsByBin(me.cardList.getBinRawValue());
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
            me.getCardList();
            DOMHelper.addClass(element, 'visible');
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
                console.error('❌ Error preparando request de card list:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CARD_LIST_REQUEST_PREP_FAILED', me.transactionId, 'method: getCardList');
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
                                    }
                                    else {
                                        console.error(response);
                                        TrackerHelper.trackEventVariable('ERROR', 'CARD_LIST_RESPONSE_NOT_SUCCESS', me.transactionId, 'method: getCardList', {
                                            response: response
                                        });
                                    }

                                    try {
                                        me.afterCardList(cardList);
                                    } catch (error) {
                                        console.error('❌ Error procesando card list:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'CARD_LIST_PROCESSING_FAILED', me.transactionId, 'method: getCardList');
                                        throw error;
                                    }
                                }
                                else {
                                    console.error('ERROR.ORDER.CARD-SERVICE');
                                    TrackerHelper.trackEventVariable('ERROR', 'CARD_LIST_SERVICE_ERROR', me.transactionId, 'method: getCardList', {
                                        response: response,
                                        status: status,
                                        error: 'Invalid status code'
                                    });
                                }
                            } catch (error) {
                                console.error('❌ Error en callback de getCardList:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'CARD_LIST_CALLBACK_ERROR', me.transactionId, 'method: getCardList', {
                                    response: response,
                                    status: status,
                                    error: error.message || error
                                });
                                throw error;
                            }
                        }
                    });
                } catch (error) {
                    console.error('❌ Error enviando request de card list:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'CARD_LIST_REQUEST_FAILED', me.transactionId, 'method: getCardList');
                    throw error;
                }
            } else {
                TrackerHelper.trackEventVariable('ERROR', 'CARD_LIST_NO_CUSTOMER_ID', me.transactionId, 'method: getCardList', {
                    customerIdentifier: customerIdentifier
                });
            }
        } catch (error) {
            console.error('❌ Error crítico en getCardList:', error);
            TrackerHelper.trackEventVariable('ERROR', 'GET_CARD_LIST_FAILED', this.transactionId, 'method: getCardList');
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
        if (this.mode == 'STANDAR') {
            var transaction = me.transaction,
                settings = transaction.settings;
            // brands = settings.brands;
            brands = settings.brands;
        }

        if (this.mode == 'CAPTURE') {
            brands = this.brands.replace(/ /g, '').split(',');
        }

        me.fields.cardNumber = new CardNumberFieldView({
            paymentForm: this,
            brands: brands,
            listeners: {
                focus: function () {
                    //TrackerHelper.trackEvent('FOCUS_ON_CARD_NUMBER');
                    // me.onCardNumberFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.cardNumber ? true : false, me.errors.cardNumber);
                },
                blur: function () {
                    // me.onCardNumberFocus(false);
                    const cardNumber = me.fields.cardNumber.getRawValue();
                    me.trackerForCardNumber(cardNumber);

                    // Siempre llamar al servicio para validar el BIN, aunque las cuotas vengan de VTEX
                    me.payButton.enableButton(false);
                    if (me.validateField('cardNumber')) {
                        me.getInstallmentsByBin(me.fields.cardNumber.getRawValue().slice(0, 6));
                    }
                    else {
                        if (!me.installments || me.installments.type !== 'FIXED') {
                            me.fields.installment.setInstallments(null);
                        }
                    }
                },
                change: function (input, value, dataBrands) {
                    me.selectedBrands = dataBrands;
                    me.cardDisplayer.setBrands(dataBrands);
                    // me.cardDisplayer.setCardNumberValue(value);
                    if (me.fields.securityCode) {
                        me.fields.securityCode.resolveMaxLen(dataBrands);
                    }
                    var tooltipImgEl = me.getEl().querySelector('[epago-identifier="tooltip-securitycode-img"]');
                    if (tooltipImgEl) {
                        var isAmex = dataBrands && dataBrands.length === 1 && dataBrands[0] === 'AMEX';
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
    trackerForCardNumber(cardNumber) {
        try {
            // Validar que el número de tarjeta no esté vacío o sea nulo
            if (!cardNumber) {
                throw new Error('El número de la tarjeta no puede estar vacío.');
            }

            // Validar que el número de tarjeta sea numérico
            if (!/^\d+$/.test(cardNumber)) {
                throw new Error('El número de la tarjeta debe contener solo dígitos.');
            }

            // Enmascarar el número de tarjeta
            const maskedCardNumber = cardNumber.slice(0, 6) + '*'.repeat(cardNumber.length - 6);

            // Realizar el seguimiento del evento
            TrackerHelper.trackEvent('BLUR_ON_CARD_NUMBER', null, { from: 'blur', card_in: maskedCardNumber });

        } catch (error) {
            console.error('Error al procesar el número de tarjeta:', error.message);
            // Aquí puedes manejar el error de la forma que prefieras, como mostrar un mensaje al usuario.
        }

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
                TrackerHelper.trackEventVariable('INFO', 'INSTALLMENTS_REQUEST_PREP_SUCCESS', me.transactionId, 'method: getInstallmentsByBin', {
                    url: url,
                    headers: headers,
                    installmentDataString: installmentDataString
                });
            } catch (error) {
                console.error('❌ Error preparando request de installments:', error);
                TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_REQUEST_PREP_FAILED', me.transactionId, 'method: getInstallmentsByBin');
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
                            let installments = [], deferredInstallments = [], dividelo = false;
                            if (status == 200) {
                                me.isValidGlobal = true;
                                if (response.success) {
                                    installments = response.data.installments;
                                    deferredInstallments = response.data.deferredInstallments;
                                    dividelo = response.data.dividelo;
                                    // me.installments = installments;
                                } else {
                                    console.error(response);
                                    TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_RESPONSE_NOT_SUCCESS', me.transactionId, 'method: getInstallmentsByBin', {
                                        response: response
                                    });
                                }
                                // me.afterInstallments(installments, deferredInstallments);
                            }
                            else if (status == 412) {
                                me.isValidGlobal = false;
                                try {
                                    me.snackbarDisplayer.setMessage(true, response.message.text);
                                    TrackerHelper.trackEventVariable('SUCCESS', 'INSTALLMENTS_VALIDATION_ERROR_SHOWN', me.transactionId, 'method: getInstallmentsByBin', {
                                        response: response,
                                        message: response.message.text
                                    });
                                } catch (error) {
                                    console.error('❌ Error mostrando mensaje de validación:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_VALIDATION_MESSAGE_FAILED', me.transactionId, 'method: getInstallmentsByBin');
                                    throw error;
                                }
                            }
                            else {
                                console.error('ERROR.ORDER.INSTALLMENTS-SERVICE');
                                TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_SERVICE_ERROR', me.transactionId, 'method: getInstallmentsByBin', {
                                    response: response,
                                    status: status,
                                    error: 'Invalid status code'
                                });
                            }

                            try {
                                me.afterInstallments(installments, deferredInstallments, dividelo);
                                me.payButton.enableButton(true);
                            } catch (error) {
                                console.error('❌ Error procesando installments:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_PROCESSING_FAILED', me.transactionId, 'method: getInstallmentsByBin');
                                throw error;
                            }
                        } catch (error) {
                            console.error('❌ Error en callback de getInstallmentsByBin:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_CALLBACK_ERROR', me.transactionId, 'method: getInstallmentsByBin', {
                                response: response,
                                status: status,
                                error: error.message || error
                            });
                            throw error;
                        }
                    }
                });
            } catch (error) {
                console.error('❌ Error enviando request de installments:', error);
                TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_REQUEST_FAILED', me.transactionId, 'method: getInstallmentsByBin');
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en getInstallmentsByBin:', error);
            TrackerHelper.trackEventVariable('ERROR', 'GET_INSTALLMENTS_BY_BIN_FAILED', this.transactionId, 'method: getInstallmentsByBin');
            throw error;
        }
    }
    afterInstallments(installments, deferredInstallments, dividelo) {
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
            this.setDividelo(dividelo);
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

        this.setDividelo(dividelo);
    }
    setDividelo(dividelo) {
        const existingContainer = document.querySelector('[epago-identifier="split-payment-container"]');

        if (dividelo && !existingContainer) {
            this.resolveInterbankScript().then(() => {
                this.addSplitPaymentComponent();
                // Cambiar el estilo del logo-interbank-container
                const logoInterbankContainer = document.querySelector('[epago-container="logo-interbank-container"]');
                if (logoInterbankContainer) {
                    logoInterbankContainer.style.display = 'flex';
                } else {
                    console.error('El contenedor con epago-identifier="logo-interbank-container" no se encontró.');
                }
            })
                .catch(error => {
                    console.error('Error loading SlicePayment script:', error);
                });;
        }
    }
    addSplitPaymentComponent() {
        // Crear un contenedor para el componente
        const existingContainer = document.querySelector('[epago-identifier="split-payment-container"]');
        if (!existingContainer && this.divideloConfig) {
            const containerDiv = document.createElement('div');
            containerDiv.setAttribute('epago-identifier', 'split-payment-container');
            containerDiv.style.position = 'relative';
            containerDiv.style.width = 'auto';
            containerDiv.style.height = 'auto';

            // Crear el componente
            const splitPayment = document.createElement('div');
            splitPayment.setAttribute('id', 'slice-payment-id-decision-wc');
            containerDiv.appendChild(splitPayment);


            // Agregar el contenedor al DOM
            //cards-mode
            const container = document.querySelector('.cards-mode [epago-identifier="epago-body"]');
            if (container) {
                container.insertBefore(containerDiv, container.firstChild);
            } else {
                console.error('El contenedor con epago-identifier="epago-body" no se encontró.');
                return;
            }

            // Verificar si el script ya existe
            if (!document.querySelector('script[data-id="slice-payment-script"]')) {
                // Crear y agregar el script dinámicamente
                const script = document.createElement('script');
                script.setAttribute('data-id', 'slice-payment-script'); // Agregar un atributo único para identificar el script
                script.textContent = `
                const slicePayment = new SlicePayment({
                    config: {
                        subscriptionKey: '${this.divideloConfig['subscriptionKey']}',
                        amount: ${this.transaction.order.amount},
                        currency: 'PEN',
                        logoUrl: '${this.divideloConfig['logo']}',
                    },
                    render: {
                        element: {
                            id: 'slice-payment-id-decision-wc',
                        },
                        location: 'decision',
                    }
                });
            
                slicePayment.init();
            `;
                document.body.appendChild(script);
            }
        } else {
            console.log('El componente ya existe y no se volverá a crear.');
        }

        // Llamar a la función para verificar periódicamente si el componente ha sido agregado al DOM
        this.checkForDecisionElement();
    }

    checkForDecisionElement() {
        let timeoutId;

        const check = () => {
            const splitPaymentComponent = document.querySelector('#slice-payment-id-decision-wc');
            if (splitPaymentComponent && splitPaymentComponent.firstChild?.shadowRoot) {
                const decisionElement = splitPaymentComponent.firstChild.shadowRoot.querySelector('.decision');
                if (decisionElement) {
                    // Agregar una clase al elemento
                    decisionElement.classList.add('custom-padding');

                    // Crear el elemento <style> si no existe
                    let styleElement = splitPaymentComponent.firstChild.shadowRoot.querySelector('style.custom-style');
                    if (!styleElement) {
                        styleElement = document.createElement('style');
                        styleElement.classList.add('custom-style');
                        styleElement.textContent = `
                            .custom-padding {
                                padding: 10px 30px !important;
                            }
                        `;
                        splitPaymentComponent.firstChild.shadowRoot.appendChild(styleElement);
                    }

                    console.log('Clase "custom-padding" agregada y estilo aplicado.');
                    clearTimeout(timeoutId); // Detener el timeout
                    return; // Salir de la función si el elemento ha sido encontrado y modificado
                }
            }
            // Volver a verificar después de un breve retraso
            timeoutId = setTimeout(check, 100);
        };

        // Iniciar la verificación periódica
        check();
    }
    resolveInterbankScript() {
        return new Promise((resolve, reject) => {
            var containerSelector = '.epago-container';
            const script = document.createElement('script');
            script.id = 'slice-payment';
            script.src = EnvironmentHelper.getEnv().ibkLibrary;

            script.onload = () => {
                resolve();
            };

            script.onerror = (event) => {
                reject(new Error(`Failed to load the script: ${script.src}`));
            };

            document.querySelector(containerSelector).prepend(script);
        });
    }
    initExpirationDateField() {
        var me = this;
        this.fields.expirationDate = new ExpirationDateFieldView({
            paymentForm: this,
            listeners: {
                focus: function () {
                    //TrackerHelper.trackEvent('FOCUS_ON_EXPIRATION_DATE');
                    // me.onExpirationDateFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.expirationDate ? true : false, me.errors.expirationDate);
                },
                blur: function () {
                    const expirationDate = me.fields.expirationDate.getRawValue();
                    const maskedExpirationDate = '*'.repeat(expirationDate.length);
                    TrackerHelper.trackEvent('BLUR_ON_EXPIRATION_DATE', null, { from: 'blur', expiration_in: maskedExpirationDate });
                    me.validateField('expirationDate');
                },
                change: function (input, value) {
                    // me.cardDisplayer.setExpirationDateValue(value);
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
        this.fields.securityCode = new SecurityCodeFieldView({
            paymentForm: this,
            listeners: {
                focus: function () {
                    //TrackerHelper.trackEvent('FOCUS_ON_SECURITY_CODE');
                    // me.onSecurityCodeFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.securityCode ? true : false, me.errors.securityCode);
                },
                blur: function () {
                    const securityCode = me.fields.securityCode.getRawValue();
                    const maskedSecurityCode = '*'.repeat(securityCode.length);
                    TrackerHelper.trackEvent('BLUR_ON_SECURITY_CODE', null, { from: 'blur', security_in: maskedSecurityCode });
                    me.validateField('securityCode');
                },
                change: function (input, value) {
                    // me.cardDisplayer.setSecurityCodeValue(value);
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
    initSecurityCodeFieldSavedCard() {
        var me = this;
        this.fieldsSavedCard.securityCodeSavedCard = new SecurityCodeFieldSavedCardView({
            paymentForm: this,
            listeners: {
                focus: function () {
                    //TrackerHelper.trackEvent('FOCUS_ON_SECURITY_CODE_SAVED_CARD');
                    // me.onSecurityCodeFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.securityCode ? true : false, me.errors.securityCode);
                },
                blur: function () {
                    // me.onSecurityCodeFocus(false);
                    me.validateFieldSavedCard('securityCodeSavedCard');
                },
                change: function (input, value) {
                    // me.cardDisplayer.setSecurityCodeValue(value);
                },
                validate: function (valid, message) {
                    if (!valid) {
                        me.errorsSavedCard.securityCodeSavedCard = message;
                    } else {
                        me.errorsSavedCard.securityCodeSavedCard = null;
                    }
                }
            }
        });
    }
    initAliasField() {
        var me = this;
        let element = DOMHelper.querySingleElement(
            me.getEl(),
            '[epago-container=section-form-alias]'
        );
        DOMHelper.removeClass(element, 'visible');
        DOMHelper.removeClass(element, 'hidden');
        DOMHelper.addClass(element, 'visible');

        this.fields.alias = new AliasFieldView({
            paymentForm: this,
            listeners: {
                focus: function () {
                },
                blur: function () {
                    TrackerHelper.trackEvent('BLUR_ON_ALIAS', null, { from: 'blur', alias_in: me.fields.alias.getRawValue() });
                    me.validateField('alias');
                },
                change: function (input, value) {
                },
                validate: function (valid, message) {
                    if (!valid) {
                        me.errors.alias = message;
                    } else {
                        me.errors.alias = null;
                    }
                }
            }
        });

        var defaultPaymentMethod = me.processors && me.processors.length > 0 ? me.processors[0].token : '';
        if (defaultPaymentMethod) {
            var truncatedPaymentMethod = defaultPaymentMethod.length > 12 ? defaultPaymentMethod.substring(0, 12) : defaultPaymentMethod;
            me.fields.alias.setValue(truncatedPaymentMethod);
        }
    }
    initCardholderNameField() {
        var me = this;
        this.fields.cardholderName = new CardholderNameFieldView({
            paymentForm: this,
            listeners: {
                focus: function () {
                    //TrackerHelper.trackEvent('FOCUS_ON_CARDHOLDER_NAME');
                    // me.onCardholderNameFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.cardholderName ? true : false, me.errors.cardholderName);
                },
                blur: function () {
                    TrackerHelper.trackEvent('BLUR_ON_CARDHOLDER_NAME', null, { from: 'blur', cardholder_in: me.fields.cardholderName.getRawValue() });
                    // me.onCardholderNameFocus(false);
                    me.validateField('cardholderName');
                },
                change: function (input, value) {
                    // me.cardDisplayer.setCardholderNameValue(value);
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
        this.fields.installment = new InstallmentFieldView({
            paymentForm: this,
            listeners: {
                focus: function () {
                    //TrackerHelper.trackEvent('FOCUS_ON_INSTALLMENT');
                    // me.onCardholderNameFocus(true);
                    // me.errorDisplayer.setMessage(me.errors.cardholderName ? true : false, me.errors.cardholderName);
                },
                blur: function () {
                    TrackerHelper.trackEvent('BLUR_ON_INSTALLMENT', null, { from: 'blur', installment_in: me.fields.installment.getRawValue() });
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
        this.fields.deferredInstallment = new DeferredInstallmentFieldView({
            paymentForm: this,
            listeners: {
                focus: function () {
                    //TrackerHelper.trackEvent('FOCUS_ON_DEFERRED_INSTALLMENT');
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
                        TrackerHelper.trackEvent('BLUR_ON_SAVE_CARD_CHECK', null, { from: 'blur', savecard_in: me.fields.saveCard.getRawValue() });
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
        if (this.mode == 'STANDAR') {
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
        me.paymentCardDisplayer = new PaymentCardDisplayerView({
            paymentForm: me,
            listeners: {
                doAction: function () {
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
        me.paymentCardDisplayer.show();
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
                console.error('❌ Error preparando request de delete card:', error);
                TrackerHelper.trackEventVariable('ERROR', 'DELETE_CARD_REQUEST_PREP_FAILED', me.transactionId, 'method: deleteCard');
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
                                    TrackerHelper.trackEvent('DELETE_CARD', null, { from: 'delete', card: cardToken });
                                    TrackerHelper.trackEventVariable('SUCCESS', 'CARD_DELETE_SUCCESS', me.transactionId, 'method: deleteCard', {
                                        response: response,
                                        cardToken: cardToken
                                    });

                                    try {
                                        me.afterDeleteCard(cardToken);
                                        TrackerHelper.trackEventVariable('SUCCESS', 'CARD_DELETE_PROCESSED', me.transactionId, 'method: deleteCard');
                                    } catch (error) {
                                        console.error('❌ Error procesando delete card:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'CARD_DELETE_PROCESSING_FAILED', me.transactionId, 'method: deleteCard');
                                        throw error;
                                    }
                                }
                                else {
                                    console.error(response);
                                    TrackerHelper.trackEventVariable('ERROR', 'CARD_DELETE_RESPONSE_NOT_SUCCESS', me.transactionId, 'method: deleteCard', {
                                        response: response
                                    });
                                }
                            }
                            else {
                                console.error('ERROR.ORDER.CARD-DELETE-SERVICE');
                                TrackerHelper.trackEventVariable('ERROR', 'CARD_DELETE_SERVICE_ERROR', me.transactionId, 'method: deleteCard', {
                                    response: response,
                                    status: status,
                                    error: 'Invalid status code'
                                });
                            }
                        } catch (error) {
                            console.error('❌ Error en callback de deleteCard:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'DELETE_CARD_CALLBACK_ERROR', me.transactionId, 'method: deleteCard', {
                                response: response,
                                status: status,
                                error: error.message || error
                            });
                            throw error;
                        }
                    }
                });
                TrackerHelper.trackEventVariable('SUCCESS', 'DELETE_CARD_REQUEST_SENT', me.transactionId, 'method: deleteCard');
            } catch (error) {
                console.error('❌ Error enviando request de delete card:', error);
                TrackerHelper.trackEventVariable('ERROR', 'DELETE_CARD_REQUEST_FAILED', me.transactionId, 'method: deleteCard');
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en deleteCard:', error);
            TrackerHelper.trackEventVariable('ERROR', 'DELETE_CARD_FAILED', this.transactionId, 'method: deleteCard');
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
        me.payButton = new PayCardButtonView({
            processorFeatures: this.processorFeatures,
            mode: this.mode,
            transactionId: this.transactionId,
            coreVersion: this.coreVersion,
            threedsVersion: this.threedsVersion,
            paymentForm: me,
            identifierOrder: this.identifierOrder,
            hashingPaymentApp: this.hashingPaymentApp,
            maxWaitTimer: this.maxWaitTimer, // Agregar el timer
            listeners: {
                response: function (responseData, paymentMethod) {
                    // Detener el timer del maxWait cuando se recibe respuesta
                    if (me.maxWaitTimer) {
                        me.maxWaitTimer.stop();
                        me.maxWaitTimer = null;
                    }
                    var messageType = 'error';
                    var messageText = responseData.message.text;
                    // var messageTransaction={};
                    if (responseData.success) {
                        // messageText = responseData.result.message
                        messageText = responseData.result && responseData.result.message ? responseData.result.message : responseData.data.message;
                        if (responseData.data && responseData.data.processor && responseData.data.processor.result && responseData.data.processor.result.accepted) {
                            messageType = 'success';
                        }
                        else if (responseData.data && responseData.data.processor && responseData.data.processor.result && !responseData.data.processor.result.accepted) {
                            messageType = 'warning';
                        }
                    }
                    me.responseDisplayer.setPaymentMethod(paymentMethod);
                    // trackeo antes de mostrar el response displayer para ver la transaccion
                    if (!me.transaction || !me.transaction.order) {
                        TrackerHelper.trackEventVariable('WARNING', 'TRANSACTION_MISSING_BEFORE_SHOW', me.transactionId, {
                            hasTransaction: !!me.transaction,
                            hasOrder: !!(me.transaction && me.transaction.order),
                            hasAmount: !!(me.transaction && me.transaction.order && me.transaction.order.amount != null),
                            hasCurrency: !!(me.transaction && me.transaction.order && me.transaction.order.currency),
                            messageType: messageType
                        });
                    }
                    me.responseDisplayer.show(messageType, messageText, me.transaction, responseData.data?.processor);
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
                            if (responseData['data']) {
                                responseListener['data'] = {
                                    'order': me.transaction.order,
                                    'payment': responseData['data']['processor'] ? responseData['data']['processor']['payment'] : responseData['data']['payment'],
                                    'result': responseData['data']['processor'] ? responseData['data']['processor']['result'] : responseData['data']['result']
                                }
                                responseListener['data']['order']['uniqueIdentifier'] = responseData['data']['processor'] ? responseData['data']['processor']['order']['uniqueIdentifier'] : responseData['data']['order']['uniqueIdentifier'];
                                responseListener['data']['order']['entity'] = responseData['data']['processor'] ? responseData['data']['processor']['order']['entity'] : responseData['data']['order']['entity'];
                            } else {
                                responseListener['data'] = {
                                    'order': me.transaction.order,
                                    'payment': responseData['payment'],
                                    'result': responseData['result']
                                }
                                responseListener['data']['order']['uniqueIdentifier'] = responseData['order']['uniqueIdentifier'];
                                responseListener['data']['order']['entity'] = responseData['entity'];
                            }

                        }
                        else {
                            responseListener['message']['code'] = responseData['data']['code'] ? responseData['data']['code'] : responseData['message']['code'];
                            responseListener['message']['text'] = responseData['data']['message'] ? responseData['data']['message'] : responseData['message']['text'];
                            responseListener['data'] = responseData['data'];
                        }

                        if (me.listeners.afterPay && typeof me.listeners.afterPay === 'function') {
                            me.listeners.afterPay(responseListener);
                            TrackerHelper.trackEvent('AFTERPAY_INVOKED', null, { from: 'response', type: 'CARD', responseListener: JSON.stringify(responseListener) });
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
            if (fieldAttrName === 'alias') {
            }
            if (isValid && !isFieldValid) {
                isValid = false;
            }
        } else {
            if (fieldAttrName === 'alias') {
            }
        }
        if (this.fields[fieldAttrName]) {
            // Suprimir texto de error — solo borde rojo via CSS invalid-field
            this.fields[fieldAttrName].getErrorDisplayer().setMessage(false, null);
        }
        // Solo marcar borde rojo si el usuario ya intentó pagar
        if (!this._payAttempted && fieldItem && fieldItem.container) {
            fieldItem.container.classList.remove('invalid-field');
        }
        return isValid;
    }
    validate() {
        this._payAttempted = true;
        var isValid = true;
        var isIntegrationMode1 = this.transaction.order.integrationMode === 1 || this.transaction.order.integrationMode === "1" || String(this.transaction.order.integrationMode).toLowerCase() === "1";
        for (var fieldAttrName in this.fields) {
            isValid = this.validateField(fieldAttrName) && isValid;
        }

        // Validar alias si es integrationMode 1 - debe estar presente y validado
        if (isIntegrationMode1) {
            if (this.fields.alias) {
                isValid = this.validateField('alias') && isValid;
            } else {
                isValid = false;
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
    validateFieldSavedCard(fieldAttrName) {
        var isValid = true;
        var fieldItem = this.fieldsSavedCard[fieldAttrName];
        if (fieldItem && fieldItem.validate) {
            var isFieldValid = fieldItem.validate();
            if (isValid && !isFieldValid) {
                isValid = false;
            }
        }
        this.fieldsSavedCard[fieldAttrName].getErrorDisplayer().setMessage(this.errorsSavedCard[fieldAttrName] ? true : false, this.errorsSavedCard[fieldAttrName]);
        return isValid;
    }
    validateSavedCard() {
        var isValid = true;
        for (var fieldAttrName in this.fieldsSavedCard) {
            isValid = this.validateFieldSavedCard(fieldAttrName) && isValid;
        }
        return isValid;
    }
    getPaymentType() {
        var me = this,
            fields = me.fields,
            cardNumber = fields.cardNumber.getRawValue(),
            securityCode = fields.securityCode.getRawValue(),
            expirationDate = fields.expirationDate.getRawValue(),
            cardholderName = fields.cardholderName.getRawValue(),
            installment = fields.installment.getRawValue(),
            deferredInstallment = fields.deferredInstallment.getRawValue();

        var cardholderData = {
            "name": cardholderName
        };

        var isIntegrationMode1 = me.transaction.order.integrationMode === 1 || me.transaction.order.integrationMode === "1" || String(me.transaction.order.integrationMode).toLowerCase() === "1";

        if (isIntegrationMode1) {
            if (fields.alias) {
                var aliasValue = fields.alias.getRawValue();
                if (aliasValue && aliasValue.trim() !== '') {
                    cardholderData.alias = aliasValue.trim();
                } else {
                }
            } else {
                console.log('⚠️ [PaymentCardFormView] getPaymentType - fields.alias no existe');
            }
        } else {
            console.log('⚠️ [PaymentCardFormView] getPaymentType - NO es integrationMode 1, integrationMode value:', me.transaction.order.integrationMode);
        }

        console.log('🔍 [PaymentCardFormView] getPaymentType - cardholderData completo:', JSON.stringify(cardholderData, null, 2));

        var payment = new PaymentPaymentType({
            "paymentMethod": this.processors[0].token,
            "card": {
                "number": cardNumber,
                "security": securityCode,
                "expiryDate": expirationDate,
                "encryptedNumber": window._epago_enc_pan || null,
                "encryptedSecurity": window._epago_enc_cvv || null,
            },
            "cardholder": cardholderData,
            "installment": {
                "installment": installment,
                "deferredInstallment": deferredInstallment
            }
        })
        return payment;
    }
    getPaymentTokenType() {
        var me = this,
            fields = me.fields,
            fieldsSavedCard = me.fieldsSavedCard,
            token = me.cardList.getTokenRawValue(),
            bin = me.cardList.getBinRawValue(),
            lastPan = me.cardList.getLastPanRawValue(),
            brand = me.cardList.getBrandRawValue(),
            securityCode = fieldsSavedCard.securityCodeSavedCard.getRawValue(),
            installment = fields.installment.getRawValue(),
            deferredInstallment = fields.deferredInstallment.getRawValue();
        var payment = new PaymentPaymentType({
            "paymentMethod": this.processors[0].token,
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
        return payment;
    }
    startAuthentication(authenticationRequest) {
        var me = this;
        me.payButton.startAuthentication(authenticationRequest);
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
            TrackerHelper.trackEventVariable('SUCCESS', 'TRIGGER_PAY_CALLED_V1', this.transactionId, 'method: triggerPay PaymentCardFormView');
        } catch (error) {
            console.error('❌ Error en triggerPay:', error);
            TrackerHelper.trackEventVariable('ERROR', 'TRIGGER_PAY_FAILED_V1', this.transactionId, 'method: triggerPay PaymentCardFormView');
            throw error;
        }
    }
}

const DEFAULT_CONFIG = {
    selectors: {
        paymentWrapper: '[epago-identifier=payment-wrapper]',
        cardListSection: '[epago-container=section-form-cardlist]',
        saveCardSection: '[epago-container=section-form-savecard]',
    }
}