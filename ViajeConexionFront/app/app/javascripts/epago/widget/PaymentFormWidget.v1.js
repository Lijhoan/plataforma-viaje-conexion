import FormPanelTemplatePaymentMethods from '../template/FormPanelTemplate_PAYMENT_METHODS.html';
import FormPanelTemplateAPP from '../template/FormPanelTemplate_APP.html';
import FormPanelTemplateCARD from '../template/FormPanelTemplate_CARD.html';
import FormPanelTemplateAPPNOFORM from '../template/FormPanelTemplate_APP_NOFORM.html';
import DOMHelper from '../helpers/DOMHelper';
import LocaleService from '../locale/LocaleService';
import PaymentTransactionType from '../types/PaymentTransactionType';
import EpagoAuthenticatorType from '../types/EpagoAuthenticatorType';
import EnvironmentHelper from '../helpers/EnvironmentHelper';
import AjaxHelper from "../helpers/AjaxHelper";
import PaymentAppFormView from '../view/form/PaymentAppFormView';
import PaymentCardFormView from '../view/form/PaymentCardFormView';
import PaymentMethodFormView from '../view/form/PaymentMethodFormView';
import PaymentAppNoFormView from '../view/form/PaymentAppNoFormView';
import ErrorHelper from '../helpers/ErrorHelper';
import UtilHelper from '../helpers/UtilHelper'
import EpagoMessageType from '../types/EpagoMessageType';
import TrackerHelper from '../helpers/TrackerHelper';


export default class PaymentWidget {

    constructor(config) {
        try {
            EnvironmentHelper.setEnv(config.environment);
            var mode = config.mode ? config.mode : 'STANDAR'; // STANDAR, ONLY_AUTH, CAPTURE, NOFORM
            this.mode = mode;
            this.identifierOrder = config.identifierOrder;
            this.hashingPaymentApp = config.hashingPaymentApp;
            var language;
            
            // Siempre inicializar transaction si existe config.transaction
            if (config.transaction) {
                // Declarar variables fuera de try-catch para que estén disponibles en todo el bloque
                var transaction;
                var authenticator;
                
                try {
                    transaction = new PaymentTransactionType(config.transaction);
                    this.transaction = transaction;
                    
                    // Solo inicializar estas propiedades si el modo lo requiere
                    if (this.mode == 'STANDAR' || this.mode == 'NOFORM') {
                        this.brands = transaction.settings.brands;
                        this.currencyCode = transaction.order.currency.code;
                        this.currencySymbol = transaction.order.currency.symbol;
                        this.amount = (Math.round(transaction.order.amount * 100) / 100).toFixed(2);
                        this.installments = config.installments;
                        var settings = transaction.settings;
                        language = settings.language;
                    } else {
                        // Para otros modos como VALIDATE, usar language de config
                        language = config.language;
                    }
                } catch (error) {
                    console.error('❌ Error creando PaymentTransactionType:', error);
                    throw error;
                }
                
                // Manejar authenticator si existe
                if (config.authentication) {
                    try {
                        authenticator = new EpagoAuthenticatorType(config.authentication);
                        if(!config.authentication.signedElement){
                            this.buildSignedElement(transaction, authenticator);
                        }
                        this.authenticator = authenticator;
                    } catch (error) {
                        console.error('❌ Error creando EpagoAuthenticatorType:', error);
                        throw error;
                    }
                } else {
                    console.log('⚠️ PaymentFormWidget.v1 - NO se creó authenticator porque no hay config.authentication');
                }
                
                if (config.transaction.payment && config.transaction.payment.paymentCode && config.transaction.payment.paymentCode.processorCode != '') {
                    try {
                        transaction.setPaymentBank(config.transaction.payment);
                    } catch (error) {
                        console.error('❌ Error configurando payment bank:', error);
                        throw error;
                    }
                }
            } else {
                language = config.language;
                console.log('⚠️ PaymentFormWidget.v1 - NO se inicializó transaction porque no hay config.transaction');
            }
            
            this.listeners = config.listeners ? config.listeners : {};
            this.transactionId = config.traceId ? config.traceId : config.transactionId;
            this.coreVersion = 1; // 1 = core legacy, 2 = new core
            this.threedsVersion = 1; // 1 = flujo con librería de cardinal 2 = flujo con librería de cybersource <=> coreVersion == 2
            this.visualConfig = { 'hide-save-card': false };
            this.maxWait =  15 * 60 * 1000;
            this.hidePayButton = config.hidePayButton === true;
            
            try {
                this.localeService = new LocaleService(language);
            } catch (error) {
                console.error('❌ Error creando LocaleService:', error);
                throw error;
            }

            
            // Tracker
            try {
                TrackerHelper.setup(this.authenticator?.identifier, this.transactionId);
                this.widgetIdentifier = UtilHelper.generateUUID();
                TrackerHelper.trackEvent('SDK_INITIALIZED', null, { identifier: this.widgetIdentifier });
            } catch (error) {
                console.error('❌ Error inicializando tracker:', error);
                TrackerHelper.trackEventVariable('ERROR', 'SDK_INITIALIZED', this.transactionId, 'method: constructor PaymentFormWidget.v1', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en constructor de PaymentWidget:', error);
            TrackerHelper.trackEventVariable('ERROR', 'CONSTRUCTOR_FAILED', this.transactionId, 'method: constructor PaymentFormWidget.v1', {
                error: error.message || error
            });
            throw error;
        }
    }

    onErrorResponse(me, containerSelector, responseData) {
        try {
            
            if (containerSelector) {
                me.containerSelector = containerSelector;
            } else {
                me.containerSelector = DEFAULT_CONTAINER_SELECTOR;
            }
            
            try {
                var containerEl = DOMHelper.querySingleElement(document, me.containerSelector);

                if (containerEl) {
                    try {
                        DOMHelper.clearElement(containerEl);

                        var FormPanelTemplate = FormPanelTemplatePaymentMethods;
                        var formPanelTemplateWithMessages = DOMHelper.parseMessages(FormPanelTemplate, me.localeService);
                        var formEl = DOMHelper.createElementFromString(formPanelTemplateWithMessages);

                        var formContainerEl = document.createElement('div');
                        DOMHelper.appendNodes(formContainerEl, formEl);
                        me.bindMethodForm(formContainerEl);
                        DOMHelper.appendNode(containerEl, formContainerEl);

                        me.view.showPaymentMethodError();
                    } catch (error) {
                        console.error('❌ Error renderizando UI de error:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'ERROR_RESPONSE_SHOW_FAILED_V1', me.transactionId, 'method: onErrorResponse PaymentFormWidget.v1', {
                            error: error.message || error
                        });
                        throw error;
                    }
                } else {
                    console.warn('⚠️ No se encontró container para mostrar error');
                }
            } catch (error) {
                console.error('❌ Error manipulando DOM en onErrorResponse:', error);
                TrackerHelper.trackEventVariable('ERROR', 'DOM_MANIPULATION_FAILED', me.transactionId, 'method: onErrorResponse PaymentFormWidget.v1', {
                    error: error.message || error
                });
                throw error;
            }
            
            if (me.listeners.afterPay && typeof me.listeners.afterPay === 'function') {
                try {
                    let responseListener = {};
                    responseListener['success'] = responseData['success'];
                    responseListener['message'] = responseData['message'];

                    me.listeners.afterPay(responseListener);
                } catch (error) {
                    console.error('❌ Error llamando afterPay listener:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AFTERPAY_LISTENER_FAILED', me.transactionId, 'method: onErrorResponse PaymentFormWidget.v1', {
                        error: error.message || error
                    });
                    throw error;
                }
            }
            
            try {
                throw new EpagoMessageType(responseData.message.code, responseData.message.message);
            } catch (error) {
                TrackerHelper.trackEventVariable('ERROR', 'EPAGO_MESSAGE_THROWN', me.transactionId, 'method: onErrorResponse PaymentFormWidget.v1', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en onErrorResponse:', error);
            TrackerHelper.trackEventVariable('ERROR', 'ONERRORRESPONSE_FAILED', me.transactionId, 'method: onErrorResponse PaymentFormWidget.v1', {
                error: error.message || error
            });
            throw error;
        }
    }

    resolveCardinal() {
        return {
            code: 'CARDINAL',
            identifier: null,
            lib: EnvironmentHelper.getEnv().cardinalLibrary,
            settings: null,
            original: null
        }
    }

    buildSignedElement(transaction, authenticator) {
        var orderNumber = transaction.order.number;
        var currencyCode = transaction.order.currency.code;
        var amount = transaction.order.amount;

        var signedElement = orderNumber + currencyCode + amount;

        authenticator.signedElement = signedElement;
    }

    render(containerSelector) {
        TrackerHelper.trackEvent('SDK_RENDERED', null, { identifier: this.widgetIdentifier });
    }

    resolveProcessors(containerSelector, processors, processorFeatures) {
        try {
            if (containerSelector) {
                this.containerSelector = containerSelector;
            } else {
                this.containerSelector = DEFAULT_CONTAINER_SELECTOR;
            }
            
            try {
                var containerEl = DOMHelper.querySingleElement(document, this.containerSelector);

                if (containerEl) {
                    try {
                        DOMHelper.clearElement(containerEl);
                    } catch (error) {
                        console.error('❌ Error limpiando container:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'CONTAINER_V1_CLEAR_FAILED', this.transactionId, 'method: resolveProcessors');
                        throw error;
                    }
                    
                    if (processorFeatures) {
                        try {
                            this.addProcessorLibraries(containerEl, processorFeatures);
                        } catch (error) {
                            console.error('❌ Error agregando librerías de procesador:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'ADD_PROCESSOR_LIBRARIES_FAILED', this.transactionId, 'method: resolveProcessors', {
                                error: error.message || error
                            });
                            throw error;
                        }
                    }

                    // Declarar paymentMethods fuera de try-catch para que esté disponible después
                    let paymentMethods;
                    
                    try {
                        paymentMethods = [];
                        for (let paymentMethod of this.transaction.settings.paymentMethods) {
                            let normalizedPaymentMethod = UtilHelper.normalizePaymentMethodId(paymentMethod);
                            let paymentMethodEl = processors.find(element => {
                                let normalizedToken = UtilHelper.normalizePaymentMethodId(element.token);
                                return normalizedToken === normalizedPaymentMethod;
                            });
                            if (paymentMethodEl) {
                                paymentMethods.push(paymentMethodEl);
                            }
                        }
                        paymentMethods = paymentMethods.length == 0 ? processors : paymentMethods;
                        this.processors = paymentMethods;
                    } catch (error) {
                        console.error('❌ Error resolviendo métodos de pago:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHODS_RESOLVE_FAILED', this.transactionId, 'method: resolveProcessors');
                        throw error;
                    }
                    
                    if (paymentMethods.length == 1) {
                        try {
                            var brands = [];
                            for (let brand of this.processors[0].brands) {
                                var isIncluded = this.transaction.settings.brands.includes(brand);
                                if (isIncluded) {
                                    brands.push(brand);
                                }
                            }
                            this.transaction.settings.brands = brands;
                            var processorToken = this.processors[0].token;
                            this.showPaymentFormView(containerEl, processorToken);
                        } catch (error) {
                            console.error('❌ Error mostrando formulario de pago único:', error);
                            throw error;
                        }
                    }
                    else {
                        try {
                            var FormPanelTemplate = FormPanelTemplatePaymentMethods;
                            var formPanelTemplateWithMessages = DOMHelper.parseMessages(FormPanelTemplate, this.localeService);
                            var formEl = DOMHelper.createElementFromString(formPanelTemplateWithMessages);

                            var formContainerEl = document.createElement('div');
                            DOMHelper.appendNodes(formContainerEl, formEl);
                            this.bindMethodForm(formContainerEl);
                            DOMHelper.appendNode(containerEl, formContainerEl);
                        } catch (error) {
                            console.error('❌ Error mostrando formulario de métodos de pago:', error);
                            throw error;
                        }
                    }
                } else {
                    console.warn('⚠️ No se encontró container para resolveProcessors');
                }
            } catch (error) {
                console.error('❌ Error manipulando DOM en resolveProcessors:', error);
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en resolveProcessors:', error);
            throw error;
        }
    }

    showPaymentFormView(containerEl, processorToken) {
        try {
            if (processorToken == 'AGORAWEB') {
                try {
                    var FormPanelTemplate = FormPanelTemplateAPP;
                    var formPanelTemplateWithMessages = DOMHelper.parseMessages(FormPanelTemplate, this.localeService);
                    var formEl = DOMHelper.createElementFromString(formPanelTemplateWithMessages);

                    var formContainerEl = document.createElement('div');
                    DOMHelper.appendNodes(formContainerEl, formEl);
                    this.bindAppForm(formContainerEl);
                    DOMHelper.appendNode(containerEl, formContainerEl);
                    TrackerHelper.trackEventVariable('SUCCESS', 'AGORAWEB_V1_FORM_SHOWED', this.transactionId, 'method: showPaymentFormView', { processorToken: processorToken });

                    try {
                        var amountOnlyText = this.numberWithCommas(this.amount);
                        var amountText = this.currencySymbol ? `${this.currencySymbol} ${amountOnlyText}` : `${amountOnlyText} (${this.currencyCode})`;
                        this.view.setAmountText(amountText);
                    } catch (error) {
                        console.error('❌ Error configurando texto de monto para AGORAWEB:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'AMOUNT_TEXT_V1_SET_FAILED', this.transactionId, 'method: showPaymentFormView');
                        throw error;
                    }
                } catch (error) {
                    console.error('❌ Error mostrando formulario AGORAWEB:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AGORAWEB_V1_FORM_FAILED', this.transactionId, 'method: showPaymentFormView');
                    throw error;
                }
            }
            else {
                try {
                    var FormPanelTemplate = FormPanelTemplateCARD;
                    var formPanelTemplateWithMessages = DOMHelper.parseMessages(FormPanelTemplate, this.localeService);
                    var formEl = DOMHelper.createElementFromString(formPanelTemplateWithMessages);

                    var formContainerEl = document.createElement('div');
                    DOMHelper.appendNodes(formContainerEl, formEl);
                    this.bindCardForm(formContainerEl);
                    DOMHelper.appendNode(containerEl, formContainerEl);
                    TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_FORM_V1_SHOWED', this.transactionId, 'method: showPaymentFormView', { processorToken: processorToken });
                    
                    try {
                        var amountOnlyText = this.numberWithCommas(this.amount);
                        var amountText = this.currencySymbol ? `${this.currencySymbol} ${amountOnlyText}` : `${amountOnlyText} (${this.currencyCode})`;
                        this.view.setAmountText(amountText);
                    } catch (error) {
                        console.error('❌ Error configurando texto de monto para CARD:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'AMOUNT_TEXT_V1_SET_FAILED', this.transactionId, 'method: showPaymentFormView');
                        throw error;
                    }
                } catch (error) {
                    console.error('❌ Error mostrando formulario CARD:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'CARD_V1_FORM_FAILED', this.transactionId, 'method: showPaymentFormView');
                    throw error;
                }
            }
        } catch (error) {
            console.error('❌ Error crítico en showPaymentFormView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'SHOWPAYMENTFORMVIEW_V1_FAILED', this.transactionId, 'method: showPaymentFormView');
            throw error;
        }
    }

    numberWithCommas(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    addProcessorLibraries(containerEl, processorFeatures) {
        if (processorFeatures && processorFeatures.lib) {
            var scriptEl = document.createElement('script');
            scriptEl.onload = trackLoadLib(processorFeatures.lib);
            scriptEl.setAttribute('src', processorFeatures.lib);
            DOMHelper.appendNode(containerEl, scriptEl);
        }
    }

    bindMethodForm(formElement) {
        try {
            this.view = new PaymentMethodFormView({
                mode: this.mode,
                transactionId: this.transactionId,
                coreVersion: this.coreVersion,
                threedsVersion: this.threedsVersion,
                visualConfig: this.visualConfig,
                maxWait: this.maxWait,
                el: formElement,
                transaction: this.transaction,
                installments: this.installments,
                authenticator: this.authenticator,
                localeService: this.localeService,
                listeners: this.listeners,
                processors: this.processors,
                processorFeatures: this.processorFeatures,
                identifierOrder: this.identifierOrder,
            });
            
            try {
                this.view.initializer();
            } catch (error) {
                console.error('❌ Error inicializando PaymentMethodFormView:', error);
                throw error;
            }
        } catch (error) {
            console.error('❌ Error creando PaymentMethodFormView:', error);
            throw error;
        }
    }
    bindAppForm(formElement) {
        try {
            this.view = new PaymentAppFormView({
                mode: this.mode,
                transactionId: this.transactionId,
                visualConfig: this.visualConfig,
                maxWait: this.maxWait,
                el: formElement,
                transaction: this.transaction,
                authenticator: this.authenticator,
                localeService: this.localeService,
                listeners: this.listeners,
                processors: this.processors,
                processorFeatures: this.processorFeatures,
                maxWaitTimer: this.maxWaitTimer,
                identifierOrder: this.identifierOrder,
                hidePayButton: this.hidePayButton,
            });
            
            try {
                this.view.initializer();
            } catch (error) {
                console.error('❌ Error inicializando PaymentAppFormView:', error);
                throw error;
            }
        } catch (error) {
            console.error('❌ Error creando PaymentAppFormView:', error);
            throw error;
        }
    }
    submit() {
        try {
            if (!this.view || typeof this.view.triggerPay !== 'function') {
                const error = new Error('submit() solo está disponible cuando el formulario de tarjeta está visible. Asegúrate de haber seleccionado Tarjetas como método de pago.');
                TrackerHelper.trackEventVariable('ERROR', 'SUBMIT_VIEW_NOT_READY_V1', this.transactionId, 'method: submit PaymentFormWidget.v1');
                throw error;
            }
            this.view.triggerPay();
            TrackerHelper.trackEventVariable('SUCCESS', 'SUBMIT_TRIGGERED_V1', this.transactionId, 'method: submit PaymentFormWidget.v1');
        } catch (error) {
            console.error('❌ Error en submit v1:', error);
            TrackerHelper.trackEventVariable('ERROR', 'SUBMIT_FAILED_V1', this.transactionId, 'method: submit PaymentFormWidget.v1', { error: error.message || error });
            throw error;
        }
    }

    bindCardForm(formElement) {
        try {
            this.view = new PaymentCardFormView({
                mode: this.mode,
                transactionId: this.transactionId,
                coreVersion: this.coreVersion,
                threedsVersion: this.threedsVersion,
                visualConfig: this.visualConfig,
                hidePayButton: this.hidePayButton,
                el: formElement,
                transaction: this.transaction,
                authenticator: this.authenticator,
                localeService: this.localeService,
                listeners: this.listeners,
                processors: this.processors,
                processorFeatures: this.processorFeatures,
                installments: this.installments,
                maxWaitTimer: this.maxWaitTimer,
                identifierOrder: this.identifierOrder,
                hashingPaymentApp: this.hashingPaymentApp,
            });
            
            try {
                this.view.initializer();
            } catch (error) {
                console.error('❌ Error inicializando PaymentCardFormView:', error);
                throw error;
            }
        } catch (error) {
            console.error('❌ Error creando PaymentCardFormView:', error);
            throw error;
        }
    }
    bindAppNoForm(formElement) {
        try {
            this.view = new PaymentAppNoFormView({
                mode: this.mode,
                transactionId: this.transactionId,
                visualConfig: this.visualConfig,
                maxWait: this.maxWait,
                el: formElement,
                transaction: this.transaction,
                authenticator: this.authenticator,
                localeService: this.localeService,
                listeners: this.listeners,
                processors: this.processors,
                processorFeatures: this.processorFeatures,
                maxWaitTimer: this.maxWaitTimer,
                identifierOrder: this.identifierOrder,
            });
            
            try {
                this.view.initializer();
            } catch (error) {
                console.error('❌ Error inicializando PaymentAppNoFormView:', error);
                throw error;
            }
        } catch (error) {
            console.error('❌ Error creando PaymentAppNoFormView:', error);
            throw error;
        }
    }

    perform_pay_app_noform(containerSelector, payment) {
        try {
            if (containerSelector) {
                this.containerSelector = containerSelector;
            } else {
                this.containerSelector = DEFAULT_CONTAINER_SELECTOR;
            }
            
            try {
                var containerEl = DOMHelper.querySingleElement(document, this.containerSelector);
                if (containerEl) {
                    try {
                        this.transaction.payment = payment;
                    } catch (error) {
                        console.error('❌ Error configurando payment:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_V1_SET_FAILED', this.transactionId, 'method: perform_pay_app_noform');
                        throw error;
                    }
                    
                    try {
                        DOMHelper.clearElement(containerEl);
                    } catch (error) {
                        console.error('❌ Error limpiando container:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'CONTAINER_V1_CLEAR_FAILED', this.transactionId, 'method: perform_pay_app_noform');
                        throw error;
                    }

                    try {
                        var FormPanelTemplate = FormPanelTemplateAPPNOFORM;
                        var formPanelTemplateWithMessages = DOMHelper.parseMessages(FormPanelTemplate, this.localeService);
                        var formEl = DOMHelper.createElementFromString(formPanelTemplateWithMessages);

                        var formContainerEl = document.createElement('div');
                        DOMHelper.appendNodes(formContainerEl, formEl);
                        this.bindAppNoForm(formContainerEl);
                        DOMHelper.appendNode(containerEl, formContainerEl);
                        TrackerHelper.trackEvent('PAYMENT_WITHOUTFORM_INVOKED');
                    } catch (error) {
                        console.error('❌ Error renderizando formulario sin formulario:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_NOFORM_V1_RENDER_FAILED', this.transactionId, 'method: perform_pay_app_noform');
                        throw error;
                    }
                } else {
                    console.warn('⚠️ No se encontró container para perform_pay_app_noform');
                    TrackerHelper.trackEventVariable('ERROR', 'CONTAINER_V1_NOT_FOUND', this.transactionId, 'method: perform_pay_app_noform');
                }
            } catch (error) {
                console.error('❌ Error manipulando DOM en perform_pay_app_noform:', error);
                TrackerHelper.trackEventVariable('ERROR', 'DOM_MANIPULATION_V1_FAILED', this.transactionId, 'method: perform_pay_app_noform');
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en perform_pay_app_noform:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PERFORM_PAY_APP_NOFORM_V1_FAILED', this.transactionId, 'method: perform_pay_app_noform');
            throw error;
        }
    }
}

const trackLoadLib = (libName) => {
    TrackerHelper.trackEvent('LIB_LOADED', null, {libName})
}

const DEFAULT_CONTAINER_SELECTOR = '.epago-container';