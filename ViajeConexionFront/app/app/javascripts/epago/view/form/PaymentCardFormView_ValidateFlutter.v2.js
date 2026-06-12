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
import AuthenticationDisplayerView from "../displayer/AuthenticationDisplayerView";
import ModalLayerSnippet_v2 from "../../snippet/ModalLayerSnippet.v2";
import PayCardButtonView_v2 from "../button/PayCardButtonView.v2";
import PaymentCardDisplayerView_v2 from "../displayer/PaymentCardDisplayerView.v2";
import SnackbarDisplayerView from "../displayer/SnackbarDisplayerView";
import TrackerHelper from "../../helpers/TrackerHelper";
import AliasFieldView from "../field/AliasFieldView";
import PaymentPaymentType from "../../types/PaymentPaymentType";
import InstallmentFieldView_v2 from "../field/InstallmentFieldView.v2";
import DeferredInstallmentFieldView_v2 from "../field/DeferredInstallmentFieldView.v2";
import SaveCardFieldView from "../field/SaveCardFieldView";
import EnvironmentHelper from "../../helpers/EnvironmentHelper";
import AjaxHelper from "../../helpers/AjaxHelper";

const DEFAULT_CONFIG = {
    selectors: {
        paymentWrapper: '[epago-identifier=payment-wrapper]',
        saveCardSection: '[epago-container=section-form-savecard]',
        installmentSection: '[epago-container=section-form-installment]',
        deferredInstallmentSection: '[epago-container=section-form-deferredInstallment]',
    }
}

export default class PaymentCardFormView_ValidateFlutter_v2 {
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
            this.installments = config.installments;
            this.maxWaitTimer = config.maxWaitTimer;
            
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración ValidateFlutter:', error);
                TrackerHelper.trackEventVariable('ERROR', 'CONFIG_MIX_FAILED_VALIDATE_FLUTTER', this.transactionId, 'method: constructor PaymentCardFormView_ValidateFlutter.v2');
                throw error;
            }
            
            try {
                this.localeService = config.localeService ? config.localeService : (new LocaleService());
            } catch (error) {
                console.error('❌ Error inicializando LocaleService ValidateFlutter:', error);
                TrackerHelper.trackEventVariable('ERROR', 'LOCALE_SERVICE_INIT_FAILED_VALIDATE_FLUTTER', this.transactionId, 'method: constructor PaymentCardFormView_ValidateFlutter.v2');
                throw error;
            }
            
            this.transaction = config.transaction;
            this.authenticator = config.authenticator;
            this.formElement = config.el;
            this.listeners = config.listeners;
            this.authenticationClosed = false;
            this.payDirect = false;
            
            // guardo el monto original para poder restaurarlo cuando cambie el BIN
            if (this.transaction && this.transaction.order && this.transaction.order.amount !== undefined) {
                this.originalAmount = this.transaction.order.amount;
            } else {
                this.originalAmount = null;
            }
            
            if (this.transaction && this.transaction.order) {
                if (!this.transaction.order.alternative && config.transaction && config.transaction.order && config.transaction.order.alternative) {
                    this.transaction.order.alternative = config.transaction.order.alternative;
                }
            }
            
            try {
                this.wrapper = DOMHelper.querySingleElement(this.formElement, this.config.selectors.paymentWrapper);
            } catch (error) {
                console.error('❌ Error encontrando wrapper element ValidateFlutter:', error);
                TrackerHelper.trackEventVariable('ERROR', 'WRAPPER_ELEMENT_NOT_FOUND_VALIDATE_FLUTTER', this.transactionId, 'method: constructor PaymentCardFormView_ValidateFlutter.v2');
                throw error;
            }
            
            this.fields = {};
            this.errors = {};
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
                console.error('❌ Error inicializando snippets ValidateFlutter:', error);
                TrackerHelper.trackEventVariable('ERROR', 'SNIPPETS_INIT_FAILED_VALIDATE_FLUTTER', this.transactionId, 'method: constructor PaymentCardFormView_ValidateFlutter.v2');
                throw error;
            }
            
            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_FORM_VIEW_VALIDATE_FLUTTER_CONSTRUCTED', this.transactionId, 'method: constructor PaymentCardFormView_ValidateFlutter.v2', { 
                mode: this.mode,
                coreVersion: this.coreVersion
            });
        } catch (error) {
            console.error('❌ Error crítico en constructor PaymentCardFormView_ValidateFlutter v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_FORM_VIEW_VALIDATE_FLUTTER_CONSTRUCTOR_FAILED', this.transactionId, 'method: constructor PaymentCardFormView_ValidateFlutter.v2');
            throw error;
        }
    }

    getEl() {
        return this.formElement;
    }

    initializer() {
        var me = this;
        
        // Determinar si es modo VALIDATE
        var isValidateMode = me.mode === 'VALIDATE';
        
        var ensureIntegrationModeClass = function() {
            var epagoBodyEl = DOMHelper.querySingleElement(me.getEl(), '[epago-identifier=epago-body]');
            if (epagoBodyEl) {
                DOMHelper.addClass(epagoBodyEl, 'integration-mode-1');
                if (isValidateMode) {
                    DOMHelper.addClass(epagoBodyEl, 'VALIDATE');
                } else {
                    DOMHelper.removeClass(epagoBodyEl, 'VALIDATE');
                }
                var hasClass = epagoBodyEl.classList.contains('integration-mode-1');
                if (!hasClass) {
                    epagoBodyEl.setAttribute('class', (epagoBodyEl.getAttribute('class') || '') + ' integration-mode-1');
                }
                return true;
            }
            return false;
        };
        
        if (!ensureIntegrationModeClass()) {
            setTimeout(function() {
                if (!ensureIntegrationModeClass()) {
                    setTimeout(ensureIntegrationModeClass, 100);
                }
            }, 50);
        }
        
        // Si NO es VALIDATE, ocultar card-viewer
        if (!isValidateMode) {
            var cardViewerEl = DOMHelper.querySingleElement(me.getEl(), '[epago-identifier=card-viewer]');
            if (cardViewerEl) {
                DOMHelper.addClass(cardViewerEl, 'hidden');
            } else {
                console.warn('⚠️ [PaymentCardFormView_ValidateFlutter.v2] No se encontró card-viewer para ocultar');
            }
        } else {
            // Si es VALIDATE, asegurar que card-viewer esté visible
            var cardViewerEl = DOMHelper.querySingleElement(me.getEl(), '[epago-identifier=card-viewer]');
            if (cardViewerEl) {
                DOMHelper.removeClass(cardViewerEl, 'hidden');
            } else {
                console.warn('⚠️ [PaymentCardFormView_ValidateFlutter.v2] No se encontró card-viewer para mostrar');
            }
        }
        
        // Inicializar campos básicos
        me.initAliasField();
        me.initCardholderNameField();
        me.initCardNumberField();
        me.initExpirationDateField();
        me.initSecurityCodeField();
        
        // Solo inicializar card viewer si es VALIDATE
        if (isValidateMode) {
            me.initCardViewer();
            // Asegurar que installments y save-card estén ocultos en VALIDATE
            var installmentSection = DOMHelper.querySingleElement(me.getEl(), me.config.selectors.installmentSection);
            if (installmentSection) {
                DOMHelper.addClass(installmentSection, 'hidden');
                DOMHelper.removeClass(installmentSection, 'visible');
            } else {
                console.warn('⚠️ [PaymentCardFormView_ValidateFlutter.v2] No se encontró installment section');
            }
            var deferredInstallmentSection = DOMHelper.querySingleElement(me.getEl(), me.config.selectors.deferredInstallmentSection);
            if (deferredInstallmentSection) {
                DOMHelper.addClass(deferredInstallmentSection, 'hidden');
                DOMHelper.removeClass(deferredInstallmentSection, 'visible');
            } else {
                console.warn('⚠️ [PaymentCardFormView_ValidateFlutter.v2] No se encontró deferred installment section');
            }
            var saveCardSection = DOMHelper.querySingleElement(me.getEl(), me.config.selectors.saveCardSection);
            if (saveCardSection) {
                DOMHelper.addClass(saveCardSection, 'hidden');
                DOMHelper.removeClass(saveCardSection, 'visible');
            } else {
                console.warn('⚠️ [PaymentCardFormView_ValidateFlutter.v2] No se encontró save card section');
            }
        } else {
            // Si NO es VALIDATE, inicializar installments y save-card
            me.initInstallmentField();
            me.initDeferredInstallmentField();
            me.initSaveCardField();
            me.updateAliasVisibility();
        }
        
        // Inicializar componentes de UI
        me.initPayButton();
        me.initErrorDisplayer();
        me.initSnackbarDisplayer();
        me.initIncompleteDataBanner();
        me.initResponseDisplayer();
        me.initAuthenticationDisplayer();
        me.initPaymentCardDisplayer();
        
        const cardholderNameStr = `${me.transaction.order.customer.name.trim()} ${me.transaction.order.customer.lastName.trim()}`;
        if (me.fields.cardholderName) {
            me.fields.cardholderName.setValue(cardholderNameStr.trim());
        }
        if (me.cardDisplayer) {
            me.cardDisplayer.setCardholderNameValue(cardholderNameStr.trim());
        }
        
        // Configurar mensaje informativo solo si es VALIDATE
        if (isValidateMode) {
            var labelInfoEl = DOMHelper.querySingleElement(me.getEl(), '[epago-identifier=label-info]');
            if (labelInfoEl && me.localeService) {
                var flutterMessage = me.localeService.getMessage('FORM.INFO.VALIDATE-FLUTTER');
                if (flutterMessage) {
                    labelInfoEl.textContent = flutterMessage;
                }
            }
        } else {
            var alertSection = DOMHelper.querySingleElement(me.getEl(), '[epago-container=section-form-alert]');
            if (alertSection) {
                DOMHelper.addClass(alertSection, 'hidden');
            }
        }
        
        TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_FORM_VIEW_FLUTTER_INITIALIZED', me.transactionId, 'method: initializer PaymentCardFormView_ValidateFlutter.v2', { 
            mode: me.mode,
            isValidate: isValidateMode
        });
    }

    initAliasField() {
        var me = this;
        var isValidateMode = me.mode === 'VALIDATE';
        let element = DOMHelper.querySingleElement(
            me.getEl(),
            '[epago-container=section-form-alias]'
        );
        if (element) {
            DOMHelper.removeClass(element, 'visible');
            DOMHelper.removeClass(element, 'hidden');

            me.fields.alias = new AliasFieldView({
                paymentForm: me,
                listeners: {
                    focus: function () {
                    },
                    blur: function () {
                        TrackerHelper.trackEvent('BLUR_ON_ALIAS', null, { from: 'blur', alias_in: me.fields.alias.getRawValue() });
                        // No validar alias en modo estándar cuando es opcional
                        if (isValidateMode) {
                            me.validateField('alias');
                        }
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

            // En modo VALIDATE, siempre mostrar el alias
            if (isValidateMode) {
                console.log('🔍 [initAliasField] - VALIDATE mode: mostrando alias');
                DOMHelper.addClass(element, 'visible');
            } else {
                // En modo estándar (no VALIDATE), ocultar inicialmente
                // La visibilidad se controlará en updateAliasVisibility()
                console.log('🔍 [initAliasField] - Modo estándar: ocultando alias inicialmente');
                DOMHelper.addClass(element, 'hidden');
                DOMHelper.removeClass(element, 'visible');
            }
        }
    }

    initCardNumberField() {
        var me = this;
        var transaction = me.transaction,
            settings = transaction.settings;
        var brands = settings.brands;

        me.fields.cardNumber = new CardNumberFieldView_v2({
            paymentForm: me,
            brands: brands,
            listeners: {
                focus: function () {
                    me.onCardNumberFocus(true);
                },
                blur: function () {
                    me.onCardNumberFocus(false);
                    me.payButton.enableButton(false);
                    if (me.mode !== 'VALIDATE') {
                        var cardNumberValue = me.fields.cardNumber.getRawValue();
                        if (cardNumberValue && cardNumberValue.length >= 6) {
                            if (me.validateField('cardNumber')) {
                                me.getInstallmentsByBin(cardNumberValue.slice(0, 6));
                            } else {
                                if (!me.installments || me.installments.type !== 'FIXED') {
                                    if (me.fields.installment) {
                                        me.fields.installment.setInstallments(null);
                                    }
                                }
                                // si el campo no es válido, restauramos el monto original
                                if (me.originalAmount !== null && me.originalAmount !== undefined) {
                                    me.transaction.order.amount = me.originalAmount;
                                    // actualizar el texto del botón con el amount restaurado
                                    me.updatePayButtonAmount();
                                }
                            }
                        } else {
                            if (me.originalAmount !== null && me.originalAmount !== undefined) {
                                me.transaction.order.amount = me.originalAmount;
                                // actualizar el texto del botón con el amount restaurado
                                me.updatePayButtonAmount();
                            }
                            if (!me.installments || me.installments.type !== 'FIXED') {
                                if (me.fields.installment) {
                                    me.fields.installment.setInstallments(null);
                                }
                            }
                        }
                    } else {
                        me.payButton.enableButton(true);
                    }
                },
                change: function (input, value, dataBrands) {
                    me.selectedBrands = dataBrands;
                    if (me.cardDisplayer) {
                        me.cardDisplayer.setBrands(dataBrands);
                        me.cardDisplayer.setCardNumberValue(value);
                    }
                    if (me.fields.securityCode) {
                        me.fields.securityCode.resolveMaxLen(dataBrands);
                    }
                    if (me.cardDisplayer && me.fields.securityCode) {
                        me.cardDisplayer.setSecurityCodeValue(me.fields.securityCode.getRawValue());
                    }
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

    initExpirationDateField() {
        var me = this;
        me.fields.expirationDate = new ExpirationDateFieldView_v2({
            paymentForm: me,
            listeners: {
                focus: function () {
                    me.onExpirationDateFocus(true);
                },
                blur: function () {
                    me.onExpirationDateFocus(false);
                    me.validateField('expirationDate');
                },
                change: function (input, value) {
                    if (me.cardDisplayer) {
                        me.cardDisplayer.setExpirationDateValue(value);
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
    }

    initSecurityCodeField() {
        var me = this;
        me.fields.securityCode = new SecurityCodeFieldView_v2({
            paymentForm: me,
            listeners: {
                focus: function () {
                    me.onSecurityCodeFocus(true);
                },
                blur: function () {
                    me.onSecurityCodeFocus(false);
                    me.validateField('securityCode');
                },
                change: function (input, value) {
                    if (me.cardDisplayer) {
                        me.cardDisplayer.setSecurityCodeValue(value);
                    }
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
        let element = DOMHelper.querySingleElement(
            me.getEl(),
            '[epago-container=section-form-cardholder]'
        );
        if (element) {
            DOMHelper.removeClass(element, 'hidden');
            DOMHelper.addClass(element, 'visible');
            
            me.fields.cardholderName = new CardholderNameFieldView_v2({
                paymentForm: me,
                listeners: {
                    focus: function () {
                        me.onCardholderNameFocus(true);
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
            
            if (me.transaction.features && me.transaction.features.readonlyFields && me.transaction.features.readonlyFields.includes('cardholderName')) {
                me.fields.cardholderName.setReadonly();
            }
        }
    }

    onCardholderNameFocus(state) {
        if (this.cardDisplayer) {
            this.cardDisplayer.selectCardholderName(state);
        }
    }

    initCardViewer() {
        var me = this;
        var transaction = me.transaction,
            settings = transaction.settings;
        var brands = settings.brands;

        me.cardDisplayer = new CardDisplayerView({
            paymentForm: me,
            brands: brands
        });
    }

    initPayButton() {
        var me = this;
        me.payButton = new PayCardButtonView_v2({
            processorFeatures: me.processorFeatures,
            mode: me.mode,
            transactionId: me.transactionId,
            coreVersion: me.coreVersion,
            threedsVersion: me.threedsVersion,
            payDirect: me.payDirect,
            paymentForm: me,
            authenticator: me.authenticator,
            identifierOrder: me.identifierOrder,
            hashingPaymentApp: me.hashingPaymentApp,
            listeners: {
                response: function (responseData, paymentMethod) {
                    var messageType = 'error';
                    var messageText = responseData.message.text;
                    if (responseData.success) {
                        messageText = responseData.result?.message ? responseData.result.message : responseData.data.message;
                    if (responseData.data?.processor?.result && responseData.data?.processor?.result?.accepted) {
                        messageType = 'success';
                    } else if (responseData.data?.processor?.result && !responseData.data.processor.result.accepted) {
                        messageType = 'warning';
                    }
                }
                
                var isIntegrationMode1 = me.transaction.order.integrationMode === 1 || 
                                       me.transaction.order.integrationMode === "1" || 
                                       String(me.transaction.order.integrationMode).toLowerCase() === "1";
                
                if (!isIntegrationMode1) {
                    if (me.loadingMask) {
                        me.loadingMask.hide();
                    }
                    if (me.loadingMaskFull) {
                        me.loadingMaskFull.hide();
                    }
                }
                if (!me.payDirect && !isIntegrationMode1) {
                    me.responseDisplayer.setPaymentMethod(paymentMethod);
                    me.responseDisplayer.show(messageType, messageText, me.transaction, responseData.data.processor);
                    
                    if (window.parent) {
                        window.parent.postMessage('epago.payment-completed', '*');
                    }
                }
                    
                    // Llamar listener y pasar resultado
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
                    } else {
                        responseListener['message']['code'] = responseData['data']['code'] ? responseData['data']['code'] : responseData['message']['code'];
                        responseListener['message']['text'] = responseData['data']['message'] ? responseData['data']['message'] : responseData['message']['text'];
                        responseListener['data'] = responseData['data'];
                    }

                    if (me.listeners.afterPay && typeof me.listeners.afterPay === 'function') {
                        me.listeners.afterPay(responseListener);
                    }
                    
                    var isValidateMode = me.mode === 'VALIDATE';
                    if (isIntegrationMode1 && isValidateMode && window.parent) {
                        try {
                            window.parent.postMessage({
                                type: 'epago.payment-completed',
                                success: responseListener['success'],
                                data: responseListener['data'],
                                message: responseListener['message']
                            }, '*');
                            TrackerHelper.trackEventVariable('SUCCESS', 'POSTMESSAGE_SENT_VALIDATE_MODE1', me.transactionId, 'method: initPayButton PaymentCardFormView_ValidateFlutter.v2', {
                                success: responseListener['success']
                            });
                        } catch (error) {
                            console.error('❌ Error emitiendo postMessage en modo VALIDATE:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'POSTMESSAGE_FAILED_VALIDATE_MODE1', me.transactionId, 'method: initPayButton PaymentCardFormView_ValidateFlutter.v2', {
                                error: error.message || error
                            });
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

    initErrorDisplayer() {
        var me = this;
        me.errorDisplayer = new ErrorDisplayerView({
            paymentForm: me
        });
    }

    initSnackbarDisplayer() {
        var me = this;
        me.snackbarDisplayer = new SnackbarDisplayerView({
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
                            break;
                        case 'pending':
                            window.print();
                            break;
                        case 'error':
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
                doEyeAction: function () {
                    var inputCVV2 = DOMHelper.querySingleElement(me.getEl(), '[epago-identifier=security-code]');
                    var eyeIcon = DOMHelper.querySingleElement(me.getEl(), '[epago-identifier=eye-icon]');
                    if (inputCVV2 && eyeIcon) {
                        me.showHideCVV2(inputCVV2, eyeIcon);
                    }
                }
            }
        });
        me.paymentCardDisplayer.setVisualMode(me.mode);
        me.paymentCardDisplayer.show();
        
        setTimeout(function() {
            var eyeButtonEl = DOMHelper.querySingleElement(me.getEl(), '[epago-identifier=eye-button]');
            var inputCVV2 = DOMHelper.querySingleElement(me.getEl(), '[epago-identifier=security-code]');
            var fieldContainer = DOMHelper.querySingleElement(me.getEl(), '[epago-container=field-security-code]');
            var eyeIcon = DOMHelper.querySingleElement(me.getEl(), '[epago-identifier=eye-icon]');
            
            if (eyeButtonEl && inputCVV2 && fieldContainer && eyeIcon) {
                // Asegurar estilos del contenedor y botón
                var containerPosition = window.getComputedStyle(fieldContainer).position;
                if (containerPosition !== 'relative' && containerPosition !== 'absolute' && containerPosition !== 'fixed') {
                    fieldContainer.style.position = 'relative';
                }
                
                var currentZIndex = window.getComputedStyle(eyeButtonEl).zIndex;
                if (!currentZIndex || currentZIndex === 'auto' || parseInt(currentZIndex) < 10) {
                    eyeButtonEl.style.zIndex = '10';
                }
                
                var inputPaddingRight = window.getComputedStyle(inputCVV2).paddingRight;
                var inputPaddingRightValue = parseInt(inputPaddingRight) || 0;
                if (inputPaddingRightValue < 40) {
                    inputCVV2.style.paddingRight = '40px';
                }
                
                if (window.getComputedStyle(eyeButtonEl).pointerEvents === 'none') {
                    eyeButtonEl.style.pointerEvents = 'auto';
                }
                if (window.getComputedStyle(eyeButtonEl).cursor !== 'pointer') {
                    eyeButtonEl.style.cursor = 'pointer';
                }
                
                var inputType = inputCVV2.type || inputCVV2.getAttribute('type') || 'password';
                var isPassword = inputType === 'password' || inputType === 'Password' || inputType === 'PASSWORD';
                
                if (isPassword && !eyeIcon.classList.contains('open')) {
                    DOMHelper.removeClass(eyeIcon, 'open');
                    DOMHelper.addClass(eyeIcon, 'close');
                    eyeIcon.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="1" y1="1" x2="23" y2="23" stroke="#666" stroke-width="2" stroke-linecap="round"/></svg>';
                    eyeIcon.style.backgroundImage = 'none';
                    eyeIcon.style.backgroundRepeat = 'none';
                    eyeIcon.style.backgroundSize = 'none';
                }
                
                eyeButtonEl.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    var inputCVV2 = DOMHelper.querySingleElement(me.getEl(), '[epago-identifier=security-code]');
                    var eyeIcon = DOMHelper.querySingleElement(me.getEl(), '[epago-identifier=eye-icon]');
                    
                    if (inputCVV2 && eyeIcon) {
                        me.showHideCVV2(inputCVV2, eyeIcon);
                    }
                    
                    if (me.paymentCardDisplayer && me.paymentCardDisplayer.onEyeAction) {
                        me.paymentCardDisplayer.onEyeAction();
                    }
                });
            }
        }, 500);
    }

    showHideCVV2(inputCVV2, eyeIcon) {
        if (!inputCVV2 || !eyeIcon) {
            return;
        }
        
        var me = this;
        
        var isCurrentlyVisible = eyeIcon.classList.contains('open');
        var shouldShow = !isCurrentlyVisible; // Toggle: si está oculto, mostrar; si está visible, ocultar
        
        var currentValue = inputCVV2.value || '';
        var cursorPosition = inputCVV2.selectionStart !== null ? inputCVV2.selectionStart : currentValue.length;
        var hadFocus = document.activeElement === inputCVV2;
        
        var newType = shouldShow ? 'text' : 'password';
        
        inputCVV2._epagoDesiredType = newType;
        
        if (!inputCVV2._epagoTypeObserver) {
            inputCVV2._epagoTypeObserver = new MutationObserver(function(mutations) {
                mutations.forEach(function(mutation) {
                    if (mutation.type === 'attributes' && mutation.attributeName === 'type') {
                        var currentType = inputCVV2.type || inputCVV2.getAttribute('type') || 'password';
                        var desiredType = inputCVV2._epagoDesiredType;
                        
                        if (desiredType && currentType !== desiredType) {
                            requestAnimationFrame(function() {
                                if (inputCVV2._epagoDesiredType && inputCVV2.type !== inputCVV2._epagoDesiredType) {
                                    inputCVV2._epagoTypeObserver.disconnect();
                                    inputCVV2.removeAttribute('type');
                                    inputCVV2.setAttribute('type', inputCVV2._epagoDesiredType);
                                    inputCVV2.type = inputCVV2._epagoDesiredType;
                                    inputCVV2._epagoTypeObserver.observe(inputCVV2, {
                                        attributes: true,
                                        attributeFilter: ['type']
                                    });
                                }
                            });
                        }
                    }
                });
            });
            
            inputCVV2._epagoTypeObserver.observe(inputCVV2, {
                attributes: true,
                attributeFilter: ['type']
            });
        }
        
        if (inputCVV2._epagoTypeObserver) {
            inputCVV2._epagoTypeObserver.disconnect();
        }
        
        inputCVV2.removeAttribute('type');
        inputCVV2.setAttribute('type', newType);
        inputCVV2.type = newType;
        
        if (inputCVV2._epagoTypeObserver) {
            inputCVV2._epagoTypeObserver.observe(inputCVV2, {
                attributes: true,
                attributeFilter: ['type']
            });
        }
        
        void inputCVV2.offsetHeight;
        
        setTimeout(function() {
            var actualType = inputCVV2.type || inputCVV2.getAttribute('type') || 'password';
            if (actualType !== newType && inputCVV2._epagoDesiredType === newType) {
                if (inputCVV2._epagoTypeObserver) {
                    inputCVV2._epagoTypeObserver.disconnect();
                }
                inputCVV2.removeAttribute('type');
                inputCVV2.setAttribute('type', newType);
                inputCVV2.type = newType;
                if (inputCVV2._epagoTypeObserver) {
                    inputCVV2._epagoTypeObserver.observe(inputCVV2, {
                        attributes: true,
                        attributeFilter: ['type']
                    });
                }
            }
        }, 10);
        
        if (inputCVV2.value !== currentValue) {
            inputCVV2.value = currentValue;
        }
        
        if (inputCVV2.setSelectionRange) {
            var safePosition = Math.min(cursorPosition, currentValue.length);
            inputCVV2.setSelectionRange(safePosition, safePosition);
        }
        
        if (shouldShow) {
            DOMHelper.removeClass(eyeIcon, 'close');
            DOMHelper.addClass(eyeIcon, 'open');
            eyeIcon.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" stroke="#666" stroke-width="2" fill="none"/></svg>';
        } else {
            DOMHelper.removeClass(eyeIcon, 'open');
            DOMHelper.addClass(eyeIcon, 'close');
            eyeIcon.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="1" y1="1" x2="23" y2="23" stroke="#666" stroke-width="2" stroke-linecap="round"/></svg>';
        }
        
        eyeIcon.style.backgroundImage = 'none';
        eyeIcon.style.backgroundRepeat = 'none';
        eyeIcon.style.backgroundSize = 'none';
        
        if (hadFocus) {
            setTimeout(function() {
                inputCVV2.focus();
                if (inputCVV2.setSelectionRange) {
                    var safePosition = Math.min(cursorPosition, inputCVV2.value.length);
                    inputCVV2.setSelectionRange(safePosition, safePosition);
                }
            }, 50);
        }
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

    validateField(fieldName) {
        var me = this;
        var isValid = true;
        var fieldItem = me.fields[fieldName];
        if (fieldItem && fieldItem.validate) {
            var isFieldValid = fieldItem.validate();
            if (isValid && !isFieldValid) {
                isValid = false;
            }
        }
        if (fieldItem && fieldItem.getErrorDisplayer) {
            // Suprimir texto de error — solo borde rojo via CSS invalid-field
            fieldItem.getErrorDisplayer().setMessage(false, null);
        }
        // Solo marcar borde rojo si el usuario ya intentó pagar
        if (!this._payAttempted && fieldItem && fieldItem.container) {
            fieldItem.container.classList.remove('invalid-field');
        }
        return isValid;
    }

    validate() {
        this._payAttempted = true;
        var me = this;
        let isValid = true;
        var isValidateMode = me.mode === 'VALIDATE';

        let validateFields = {};
        validateFields.cardNumber = me.fields.cardNumber;
        validateFields.cardholderName = me.fields.cardholderName;
        validateFields.expirationDate = me.fields.expirationDate;
        validateFields.securityCode = me.fields.securityCode;
        
        for (var fieldAttrName in validateFields) {
            if (validateFields[fieldAttrName]) {
                isValid = me.validateField(fieldAttrName) && isValid;
            }
        }
        
        var isIntegrationMode1 = me.transaction.order.integrationMode === 1 || 
                           me.transaction.order.integrationMode === "1" || 
                           String(me.transaction.order.integrationMode).toLowerCase() === "1";
        // Solo validar alias en modo VALIDATE (en modo estándar, el alias es opcional cuando se muestra dinámicamente)
        if (isValidateMode && isIntegrationMode1 && me.fields.alias) {
            isValid = me.validateField('alias') && isValid;
        }
        
        if (!isValidateMode) {
            if (me.fields.installment) {
                isValid = me.validateField('installment') && isValid;
            }
            if (me.fields.deferredInstallment) {
                isValid = me.validateField('deferredInstallment') && isValid;
            }
            if (me.fields.saveCard) {
                isValid = me.validateField('saveCard') && isValid;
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

    getPaymentType() {
        try {
            var me = this,
                fields = me.fields,
                cardNumber = fields.cardNumber.getRawValue(),
                securityCode = fields.securityCode.getRawValue(),
                expirationDate = fields.expirationDate.getRawValue(),
                cardholderName = fields.cardholderName ? fields.cardholderName.getRawValue() : '';
            
            if (!me.processors || !Array.isArray(me.processors) || me.processors.length === 0) {
                const error = new Error('No hay processors válidos disponibles para obtener el tipo de pago');
                console.error('❌ Error en getPaymentType:', error);
                TrackerHelper.trackEventVariable('ERROR', 'GET_PAYMENT_TYPE_NO_PROCESSORS', me.transactionId, 'method: getPaymentType PaymentCardFormView_ValidateFlutter.v2', {
                    hasProcessors: !!me.processors,
                    processorsLength: me.processors ? me.processors.length : 0
                });
                throw error;
            }
            
            if (!me.processors[0] || !me.processors[0].token) {
                const error = new Error('El processor no tiene un token válido');
                console.error('❌ Error en getPaymentType:', error);
                TrackerHelper.trackEventVariable('ERROR', 'GET_PAYMENT_TYPE_NO_TOKEN', me.transactionId, 'method: getPaymentType PaymentCardFormView_ValidateFlutter.v2', {
                    hasFirstProcessor: !!me.processors[0],
                    hasToken: me.processors[0] ? !!me.processors[0].token : false
                });
                throw error;
            }
            
            var cardholderData = {
                "name": cardholderName
            };
            
            var isIntegrationMode1 = me.transaction.order.integrationMode === 1 || 
                               me.transaction.order.integrationMode === "1" || 
                               String(me.transaction.order.integrationMode).toLowerCase() === "1";
            
            if (isIntegrationMode1 && fields.alias) {
                var aliasValue = fields.alias.getRawValue();
                if (aliasValue && aliasValue.trim() !== '') {
                    cardholderData.alias = aliasValue.trim();
                }
            }
            
            var isValidateMode = me.mode === 'VALIDATE';
            
            var installmentValue = "0";
            var deferredInstallmentValue = "0";
            if (!isValidateMode) {
                if (fields.installment) {
                    installmentValue = fields.installment.getRawValue() || "0";
                }
                if (fields.deferredInstallment) {
                    deferredInstallmentValue = fields.deferredInstallment.getRawValue() || "0";
                }
            }
            
            var registerFrequent = false;
            if (!isValidateMode && fields.saveCard) {
                var saveCardValue = fields.saveCard.getRawValue();
                registerFrequent = saveCardValue === true || saveCardValue === "true" || String(saveCardValue).toLowerCase() === "true";
            }
            
            var payment = new PaymentPaymentType({
                "paymentMethod": me.processors[0].token,
                "card": {
                    "number": cardNumber,
                    "security": securityCode,
                    "expiryDate": expirationDate,
                },
                "cardholder": cardholderData,
                "installment": {
                    "installment": installmentValue,
                    "deferredInstallment": deferredInstallmentValue
                },
                "registerFrequent": registerFrequent
            });
            
            return payment;
        } catch (error) {
            console.error('❌ Error crítico en getPaymentType:', error);
            TrackerHelper.trackEventVariable('ERROR', 'GET_PAYMENT_TYPE_FAILED', this.transactionId, 'method: getPaymentType PaymentCardFormView_ValidateFlutter.v2', {
                error: error.message || error
            });
            throw error;
        }
    }

    getPaymentTokenType() {
        throw new Error('getPaymentTokenType no está disponible en modo VALIDATE');
    }

    startAuthentication(authenticationRequest) {
        var me = this;
        if (me.payButton && me.payButton.startAuthentication) {
            me.payButton.startAuthentication(authenticationRequest);
        }
    }

    setProcessorPartner(processorPartner) {
        if (this.payButton && this.payButton.setProcessorPartner) {
            this.payButton.setProcessorPartner(processorPartner);
        }
    }

    setProcessors(processors) {
        this.processors = processors;
        if (this.payButton && this.payButton.setProcessors) {
            this.payButton.setProcessors(processors);
        }
    }

    getFieldValue(fieldName) {
        if (this.fields[fieldName]) {
            return this.fields[fieldName].getValue();
        }
        return null;
    }

    getFieldRawValue(fieldName) {
        if (this.fields[fieldName]) {
            return this.fields[fieldName].getRawValue();
        }
        return null;
    }

    setPayButtonText(payButtonText) {
        if (this.payButton && this.payButton.setPayButtonText) {
            this.payButton.setPayButtonText(payButtonText);
        }
    }

    updatePayButtonAmount() {
        var me = this;
        try {
            if (!me.transaction || !me.transaction.order || me.transaction.order.amount === undefined) {
                return;
            }
            
            var amount = me.transaction.order.amount;
            var currency = me.transaction.order.currency;
            
            var numberWithCommas = function(num) {
                return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
            };
            
            var amountOnlyText = numberWithCommas(amount);
            var currencyCode = currency && currency.code ? currency.code : 'PEN';
            var currencySymbol = currency && currency.symbol ? currency.symbol : null;
            
            var hasAlternativePrice = me.originalAmount !== null && 
                                     me.originalAmount !== undefined && 
                                     me.originalAmount !== amount;
            
            var payButtonText;
            
            if (hasAlternativePrice) {
                var originalAmountText = numberWithCommas(me.originalAmount);
                var originalPriceText = currencySymbol ? `${currencySymbol} ${originalAmountText}` : `${originalAmountText} (${currencyCode})`;
                var newPriceText = currencySymbol ? `${currencySymbol} ${amountOnlyText}` : `${amountOnlyText} (${currencyCode})`;
                
                payButtonText = `Pagar <s style="opacity: 0.6;">${originalPriceText}</s> ${newPriceText}`;
                
                console.log('🔍 [updatePayButtonAmount] - Precio alternativo aplicado:', {
                    original: me.originalAmount,
                    nuevo: amount,
                    texto: payButtonText
                });
            } else {
                var priceText = currencySymbol ? `${currencySymbol} ${amountOnlyText}` : `${amountOnlyText} (${currencyCode})`;
                payButtonText = `Pagar ${priceText}`;
            }
            
            me.setPayButtonText(payButtonText);
            
            console.log('🔍 [updatePayButtonAmount] - Botón actualizado:', payButtonText);
        } catch (error) {
            console.error('❌ Error actualizando texto del botón:', error);
            TrackerHelper.trackEventVariable('ERROR', 'UPDATE_PAY_BUTTON_AMOUNT_FAILED', me.transactionId, 'method: updatePayButtonAmount PaymentCardFormView_ValidateFlutter.v2', {
                error: error.message || error
            });
        }
    }

    initInstallmentField() {
        var me = this;
        let element = DOMHelper.querySingleElement(
            me.getEl(),
            me.config.selectors.installmentSection
        );
        if (element) {
            DOMHelper.addClass(element, 'hidden');
            DOMHelper.removeClass(element, 'visible');
            
            me.fields.installment = new InstallmentFieldView_v2({
                paymentForm: me,
                installments: me.installments,
                listeners: {
                    focus: function () {
                    },
                    blur: function () {
                        me.validateField('installment');
                    },
                    change: function (input, value) {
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
    }

    initDeferredInstallmentField() {
        var me = this;
        let element = DOMHelper.querySingleElement(
            me.getEl(),
            me.config.selectors.deferredInstallmentSection
        );
        if (element) {
            DOMHelper.addClass(element, 'hidden');
            DOMHelper.removeClass(element, 'visible');
            
            me.fields.deferredInstallment = new DeferredInstallmentFieldView_v2({
                paymentForm: me,
                listeners: {
                    focus: function () {
                    },
                    blur: function () {
                        me.validateField('deferredInstallment');
                    },
                    change: function (input, value) {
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
    }

    initSaveCardField() {
        var me = this;
        let element = DOMHelper.querySingleElement(
            me.getEl(),
            me.config.selectors.saveCardSection
        );
        if (element) {
            DOMHelper.removeClass(element, 'hidden');
            DOMHelper.removeClass(element, 'visible');

            if (me.visualConfig && me.visualConfig['hide-save-card']) {
                DOMHelper.addClass(element, 'hidden');
                return;
            }
            
            if (me.visualConfig && me.visualConfig['always-tokenizable']) {
                DOMHelper.addClass(element, 'hidden');
                return;
            }
            
            var shouldShowSaveCard = true;
            if (me.transaction && me.transaction.order && me.transaction.order.payment) {
                var registerFrequent = me.transaction.order.payment.registerFrequent;
                // Si registerFrequent está explícitamente en false, no mostrar
                if (registerFrequent === false || registerFrequent === "false" || String(registerFrequent).toLowerCase() === "false") {
                    shouldShowSaveCard = false;
                }
            }
            
            if (shouldShowSaveCard) {
                me.fields.saveCard = new SaveCardFieldView({
                    paymentForm: me,
                    listeners: {
                        blur: function () {
                            me.validateField('saveCard');
                        },
                        change: function (input, value) {
                            // Controlar visibilidad del alias dinámicamente cuando cambia el check de save-card
                            console.log('🔍 [saveCard change listener] - Check cambió, nuevo valor:', value);
                            me.updateAliasVisibility();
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
            } else {
                DOMHelper.addClass(element, 'hidden');
            }
        }
    }

    updateAliasVisibility() {
        var me = this;
        var isValidateMode = me.mode === 'VALIDATE';
        
        console.log('🔍 [updateAliasVisibility] - Iniciando, mode:', me.mode, 'isValidateMode:', isValidateMode);
        
        // Solo aplicar esta lógica en modo estándar (no VALIDATE)
        if (isValidateMode) {
            console.log('🔍 [updateAliasVisibility] - Es modo VALIDATE, saliendo');
            return;
        }

        var aliasElement = DOMHelper.querySingleElement(
            me.getEl(),
            '[epago-container=section-form-alias]'
        );

        if (!aliasElement) {
            console.log('🔍 [updateAliasVisibility] - No se encontró aliasElement, saliendo');
            return;
        }

        var alwaysTokenizable = me.visualConfig && me.visualConfig['always-tokenizable'];
        var isAlwaysTokenizable = alwaysTokenizable === true || alwaysTokenizable === "true" || String(alwaysTokenizable).toLowerCase() === "true";
        
        console.log('🔍 [updateAliasVisibility] - alwaysTokenizable:', alwaysTokenizable, 'isAlwaysTokenizable:', isAlwaysTokenizable);

        if (isAlwaysTokenizable) {
            // Si always-tokenizable es true, el alias siempre debe estar visible
            console.log('🔍 [updateAliasVisibility] - alwaysTokenizable es true: mostrando alias');
            DOMHelper.removeClass(aliasElement, 'hidden');
            DOMHelper.addClass(aliasElement, 'visible');
        } else {
            // Si always-tokenizable es false, mostrar/ocultar según el estado del check
            console.log('🔍 [updateAliasVisibility] - alwaysTokenizable es false: verificando check');
            if (me.fields.saveCard) {
                var saveCardValue = me.fields.saveCard.getRawValue();
                var isSaveCardChecked = saveCardValue === true || saveCardValue === "true" || String(saveCardValue).toLowerCase() === "true";
                
                console.log('🔍 [updateAliasVisibility] - saveCardValue:', saveCardValue, 'isSaveCardChecked:', isSaveCardChecked);
                
                if (isSaveCardChecked) {
                    // Si el check está marcado, mostrar el alias
                    console.log('🔍 [updateAliasVisibility] - Check marcado: MOSTRANDO alias');
                    DOMHelper.removeClass(aliasElement, 'hidden');
                    DOMHelper.addClass(aliasElement, 'visible');
                } else {
                    // Si el check NO está marcado, ocultar el alias
                    console.log('🔍 [updateAliasVisibility] - Check NO marcado: OCULTANDO alias');
                    DOMHelper.removeClass(aliasElement, 'visible');
                    DOMHelper.addClass(aliasElement, 'hidden');
                }
            } else {
                // Si no hay saveCard field, ocultar el alias (no debería llegar aquí en condiciones normales)
                console.log('🔍 [updateAliasVisibility] - No hay saveCard field: OCULTANDO alias');
                DOMHelper.removeClass(aliasElement, 'visible');
                DOMHelper.addClass(aliasElement, 'hidden');
            }
        }
        
        var finalClasses = aliasElement.className;
        console.log('🔍 [updateAliasVisibility] - Clases finales del alias:', finalClasses);
    }

    getInstallmentsByBin(bin) {
        try {
            var me = this;
            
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
            } catch (error) {
                console.error('❌ Error preparando request de installments:', error);
                TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_REQUEST_PREP_FAILED', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView_ValidateFlutter.v2');
                throw error;
            }

            try {
                AjaxHelper.request({
                    url: url,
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
                                    
                                    // campo alternative si existe en la respuesta
                                    if (response.data && response.data.alternative) {
                                        var alternativeKey = response.data.alternative;
                                        
                                        if (me.transaction && me.transaction.order) {
                                            if (!me.transaction.order.alternative) {
                                                me.transaction.order.alternative = {};
                                            }
                                        }
                                        
                                        // verifico si existe transaction.order.alternative y tiene la clave
                                        if (me.transaction && 
                                            me.transaction.order && 
                                            me.transaction.order.alternative && 
                                            me.transaction.order.alternative[alternativeKey] !== undefined) {
                                            
                                            // actualizamos el amount con el valor alternativo
                                            me.transaction.order.amount = me.transaction.order.alternative[alternativeKey];
                                            
                                            console.log('🔍 [getInstallmentsByBin] - Amount actualizado por alternative:', {
                                                alternative: alternativeKey,
                                                originalAmount: me.originalAmount,
                                                newAmount: me.transaction.order.amount
                                            });
                                            
                                            // actualizar el texto del botón con el nuevo amount
                                            me.updatePayButtonAmount();
                                            
                                            TrackerHelper.trackEventVariable('SUCCESS', 'AMOUNT_UPDATED_BY_ALTERNATIVE', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView_ValidateFlutter.v2', {
                                                alternative: alternativeKey,
                                                originalAmount: me.originalAmount,
                                                newAmount: me.transaction.order.amount
                                            });
                                        } else {
                                            console.log('🔍 [getInstallmentsByBin] - Alternative recibido pero no existe en order.alternative, restaurando amount original');
                                            // si no existe la alternativa en order.alternative, restauramos el original
                                            if (me.originalAmount !== null && me.originalAmount !== undefined) {
                                                me.transaction.order.amount = me.originalAmount;
                                                // actualizar el texto del botón con el amount restaurado
                                                me.updatePayButtonAmount();
                                            }
                                        }
                                    } else {
                                        // no hay alternative en la respuesta, restauramos el amount original
                                        if (me.originalAmount !== null && me.originalAmount !== undefined) {
                                            me.transaction.order.amount = me.originalAmount;
                                            console.log('🔍 [getInstallmentsByBin] - No hay alternative, restaurando amount original:', me.originalAmount);
                                            // actualizar el texto del botón con el amount restaurado
                                            me.updatePayButtonAmount();
                                        }
                                    }
                                } else {
                                    console.error(response);
                                    TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_RESPONSE_NOT_SUCCESS', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView_ValidateFlutter.v2', { 
                                        response: response
                                    });
                                    // si la respuesta no es exitosa, restauramos el amount original
                                    if (me.originalAmount !== null && me.originalAmount !== undefined) {
                                        me.transaction.order.amount = me.originalAmount;
                                        // actualizar el texto del botón con el amount restaurado
                                        me.updatePayButtonAmount();
                                    }
                                }
                            }
                            else if (status == 412) {
                                me.isValidGlobal = false;
                                try {
                                    me.snackbarDisplayer.setMessage(true, response.message.text);
                                } catch (error) {
                                    console.error('❌ Error mostrando mensaje de validación:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_VALIDATION_MESSAGE_FAILED', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView_ValidateFlutter.v2');
                                    throw error;
                                }
                                // restauramos el amount original en caso de error de validación
                                if (me.originalAmount !== null && me.originalAmount !== undefined) {
                                    me.transaction.order.amount = me.originalAmount;
                                    // actualizar el texto del botón con el amount restaurado
                                    me.updatePayButtonAmount();
                                }
                            }
                            else {
                                console.error('ERROR.ORDER.INSTALLMENTS-SERVICE');
                                TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_SERVICE_ERROR', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView_ValidateFlutter.v2', { 
                                    response: response, 
                                    status: status,
                                    error: 'Invalid status code'
                                });
                                // restauramos el amount original en caso de error del servicio
                                if (me.originalAmount !== null && me.originalAmount !== undefined) {
                                    me.transaction.order.amount = me.originalAmount;
                                    // actualizar el texto del botón con el amount restaurado
                                    me.updatePayButtonAmount();
                                }
                            }
                            
                            try {
                                me.afterInstallments(installments, deferredInstallments, dividelo);
                                me.payButton.enableButton(true);
                            } catch (error) {
                                console.error('❌ Error procesando installments:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_PROCESSING_FAILED', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView_ValidateFlutter.v2');
                                throw error;
                            }
                        } catch (error) {
                            console.error('❌ Error en callback de getInstallmentsByBin:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_CALLBACK_ERROR', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView_ValidateFlutter.v2', { 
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
                TrackerHelper.trackEventVariable('ERROR', 'INSTALLMENTS_REQUEST_FAILED', me.transactionId, 'method: getInstallmentsByBin PaymentCardFormView_ValidateFlutter.v2');
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en getInstallmentsByBin:', error);
            TrackerHelper.trackEventVariable('ERROR', 'GET_INSTALLMENTS_BY_BIN_FAILED', this.transactionId, 'method: getInstallmentsByBin PaymentCardFormView_ValidateFlutter.v2');
            throw error;
        }
    }

    afterInstallments(installments, deferredInstallments, dividelo) {
        var me = this;
        
        if (me.installments && me.installments.type === 'FIXED') {
            const fixedNumber = parseInt(String(me.installments.number ?? '').trim(), 10);
            const fixedDeferred = parseInt(String(me.installments.deferred ?? '').trim(), 10);
            const hasFixedInstallments = fixedNumber > 0;
            const hasFixedDeferred = fixedDeferred > 0;

            if (hasFixedInstallments || hasFixedDeferred) {
                if (hasFixedInstallments && hasFixedDeferred) {
                    if (me.fields.installment) {
                        me.fields.installment.show();
                    }
                    if (me.fields.deferredInstallment) {
                        me.fields.deferredInstallment.show();
                    }
                } else if (hasFixedInstallments) {
                    if (me.fields.installment) {
                        me.fields.installment.showFull();
                    }
                    if (me.fields.deferredInstallment) {
                        me.fields.deferredInstallment.hide();
                    }
                } else {
                    if (me.fields.installment) {
                        me.fields.installment.hide();
                    }
                    if (me.fields.deferredInstallment) {
                        me.fields.deferredInstallment.showFull();
                    }
                }
                return;
            }
            if (me.fields.installment) {
                me.fields.installment.setInstallments([]);
                me.fields.installment.hide();
            }
            if (me.fields.deferredInstallment) {
                me.fields.deferredInstallment.setInstallments([]);
                me.fields.deferredInstallment.hide();
            }
            return;
        }
        
        if (me.fields.installment) {
            me.fields.installment.setInstallments(installments);
        }
        if (me.fields.deferredInstallment) {
            me.fields.deferredInstallment.setInstallments(deferredInstallments);
        }

        if (installments.length > 0 && deferredInstallments.length > 0) {
            if (me.fields.installment) {
                me.fields.installment.show();
            }
            if (me.fields.deferredInstallment) {
                me.fields.deferredInstallment.show();
            }
        }
        else if (installments.length > 0 && deferredInstallments.length == 0) {
            if (me.fields.installment) {
                me.fields.installment.showFull();
            }
            if (me.fields.deferredInstallment) {
                me.fields.deferredInstallment.hide();
            }
        }
        else if (installments.length == 0 && deferredInstallments.length > 0) {
            if (me.fields.installment) {
                me.fields.installment.hide();
            }
            if (me.fields.deferredInstallment) {
                me.fields.deferredInstallment.showFull();
            }
        }
        else {
            if (me.fields.installment) {
                me.fields.installment.hide();
            }
            if (me.fields.deferredInstallment) {
                me.fields.deferredInstallment.hide();
            }
        }
    }
}