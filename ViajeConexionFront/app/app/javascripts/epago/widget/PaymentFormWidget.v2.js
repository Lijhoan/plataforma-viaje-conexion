import FormPanelTemplatePaymentMethods from '../template/FormPanelTemplate_PAYMENT_METHODS.html';
import FormPanelTemplateAPP from '../template/FormPanelTemplate_APP_V2.html';
import FormPanelTemplateCARD from '../template/FormPanelTemplate_CARD_V2.html';
import FormPanelTemplateAPPDIRECT from '../template/FormPanelTemplate_APP_DIRECT.html';
import FormPanelTemplateCARDDIRECT from '../template/FormPanelTemplate_CARD_DIRECT.html';
import FormPanelTemplateONLYAUTH from '../template/FormPanelTemplate_ONLY_AUTH.html';
import FormPanelTemplateCARDVALIDATEFLUTTER from '../template/FormPanelTemplate_CARD_VALIDATE_FLUTTER.html';
import DOMHelper from '../helpers/DOMHelper';
import LocaleService from '../locale/LocaleService.v2';
import PaymentTransactionType from '../types/PaymentTransactionType';
import EpagoAuthenticatorType from '../types/EpagoAuthenticatorType';
import EnvironmentHelper from '../helpers/EnvironmentHelper';
import AjaxHelper from "../helpers/AjaxHelper";
import PaymentAppFormView_v2 from '../view/form/PaymentAppFormView.v2';
import PaymentCardFormView_v2 from '../view/form/PaymentCardFormView.v2';
import PaymentCardFormView_ValidateFlutter_v2 from '../view/form/PaymentCardFormView_ValidateFlutter.v2';
import PaymentMethodFormView_v2 from '../view/form/PaymentMethodFormView.v2';
import ErrorHelper from '../helpers/ErrorHelper';
import UtilHelper from '../helpers/UtilHelper'
import EpagoMessageType from '../types/EpagoMessageType';
import TrackerHelper from '../helpers/TrackerHelper';

export default class PaymentWidget {

    constructor(config) {
        try {
            EnvironmentHelper.setEnv(config.environment);
            var mode = config.mode && config.mode != 'NOFORM' ? config.mode : 'STANDAR'; // STANDAR, ONLY_AUTH, CAPTURE, VALIDATE
            this.mode = mode;
            this.identifierOrder = config.identifierOrder;        
            this.hashingPaymentApp = config.hashingPaymentApp;
            var language;
            
            if (this.mode == 'STANDAR' || this.mode == 'VALIDATE') {
                // Declarar variables fuera de try-catch para que estén disponibles en todo el bloque
                var transaction;
                var authenticator = null;
                
                if (this.mode == 'VALIDATE') {
                    try {
                        this.prepareTransactionForValidate(config.transaction);
                    } catch (error) {
                        console.error('❌ Error preparando transacción para VALIDATE:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'PREPARE_TRANSACTION_FOR_VALIDATE_FAILED', this.transactionId, 'method: constructor', {
                            error: error.message || error
                        });
                        throw error;
                    }
                }
                
                try {
                    transaction = new PaymentTransactionType(config.transaction);
                    this.brands = transaction.settings.brands;
                    this.currencyCode = transaction.order.currency.code;
                    this.currencySymbol = transaction.order.currency.symbol;
                    this.amount = (Math.round(transaction.order.amount * 100) / 100).toFixed(2);
                    this.transaction = transaction;
                } catch (error) {
                    console.error('❌ Error creando PaymentTransactionType v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'TRANSACTION_CREATION_FAILED_V2', this.transactionId, 'method: constructor', {
                        error: error.message || error
                    });
                    throw error;
                }
                
                if (transaction && config.authentication) {
                    try {
                        authenticator = new EpagoAuthenticatorType(config.authentication);
                        if(!config.authentication.signedElement){
                            this.buildSignedElement(transaction, authenticator);
                        }
                        this.authenticator = authenticator;
                    } catch (error) {
                        console.error('❌ Error creando EpagoAuthenticatorType v2:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'AUTHENTICATOR_CREATION_FAILED_V2', this.transactionId, 'method: constructor', {
                            error: error.message || error
                        });
                        throw error;
                    }
                } else {
                    console.log('⚠️ PaymentFormWidget.v2 - NO se creó authenticator porque no hay config.authentication');
                }
                
                if (config.transaction.payment && config.transaction.payment.paymentCode && config.transaction.payment.paymentCode.processorCode != '') {
                    try {
                        transaction.setPaymentBank(config.transaction.payment);
                    } catch (error) {
                        console.error('❌ Error configurando payment bank v2:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_BANK_CONFIGURATION_FAILED_V2', this.transactionId, 'method: constructor', {
                            error: error.message || error
                        });
                        throw error;
                    }
                }
            } else {
                language = config.language;
                console.log('⚠️ PaymentFormWidget.v2 - NO se inicializó transaction porque no hay config.transaction');
            }
            
            this.listeners = config.listeners ? config.listeners : {};
            
            try {
                this.localeService = new LocaleService(language);
            } catch (error) {
                console.error('❌ Error creando LocaleService v2:', error);
                throw error;
            }
            
            this.transactionId = config.traceId ? config.traceId : config.transactionId;
            this.coreVersion = 1; // 1 = core legacy, 2 = new core
            this.threedsVersion = 1; // 1 = flujo con librería de cardinal 2 = flujo con librería de cybersource <=> coreVersion == 2
            this.visualConfig = { 'hide-save-card': false };
            if (config.visualConfig) {
                this.visualConfig = { ...this.visualConfig, ...config.visualConfig };
            }
            if (this.visualConfig['always-tokenizable']) {
                if (!this.transaction.settings) {
                    this.transaction.settings = {};
                }
                this.transaction.settings.alwaysTokenizable = true;
            }
            this.maxWait = 15 * 60 * 1000;
            this.payDirect = false;
            this.isCardRegistered = config.isCardRegistered || false;
            this.hidePayButton = config.hidePayButton === true;
            this.typography = config.typography || null;
            this.installments = config.installments;
        } catch (error) {
            console.error('❌ Error crítico en constructor de PaymentWidget v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'CONSTRUCTOR_FAILED_V2', this.transactionId, 'method: constructor');
            throw error;
        }
    }

    prepareTransactionForValidate(transaction) {
        try {
            // transaction.order["amount"] = 1;
            try {
                transaction.order["discounts"] = 0;
                transaction.order["taxes"] = 0;
                transaction.order["fee"] = 0;
                transaction.order["shippingAmount"] = 0;
                transaction.order["dispatch"] = "HOME_DELIVERY";
            } catch (error) {
                console.error('❌ Error configurando campos básicos de order:', error);
                TrackerHelper.trackEventVariable('ERROR', 'ORDER_BASIC_FIELDS_SET_FAILED', this.transactionId, 'method: prepareTransactionForValidate',{
                    error: error.message || error
                });
                throw error;
            }
            
            // transaction.order["currency"] = { "code": "PEN" };
            try {
                transaction.order["products"] = [{ "name": "Registro Tarjeta", "quantity": 1, "unitAmount": 1, "amount": 1, "sku": "1020304005060", "category": "Entrada", "discount": 0, "shipping": 0 }];
                // Compatibilidad legacy: duplicar en details si existe products
                transaction.order["details"] = transaction.order["products"];
            } catch (error) {
                console.error('❌ Error configurando productos de order:', error);
                TrackerHelper.trackEventVariable('ERROR', 'ORDER_PRODUCTS_SET_FAILED', this.transactionId, 'method: prepareTransactionForValidate',{
                    error: error.message || error
                });
                throw error;
            }
            
            // Agregar metadata NumeroPedido
            try {
                if (!Array.isArray(transaction.order["metadata"])) {
                    transaction.order["metadata"] = [];
                }
                transaction.order["metadata"].push({ name: "NumeroPedido", value: "SAFASDFAS57A" });
            } catch (error) {
                console.error('❌ Error configurando metadata de order:', error);
                TrackerHelper.trackEventVariable('ERROR', 'ORDER_METADATA_SET_FAILED', this.transactionId, 'method: prepareTransactionForValidate PaymentFormWidget.v2',{
                    error: error.message || error
                });
                throw error;
            }
            
        } catch (error) {
            console.error('❌ Error crítico en prepareTransactionForValidate:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PREPARE_TRANSACTION_FOR_VALIDATE_FAILED', this.transactionId, 'method: prepareTransactionForValidate PaymentFormWidget.v2',{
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
                        // this.processors = paymentMethods;
                        me.bindMethodForm(formContainerEl);
                        DOMHelper.appendNode(containerEl, formContainerEl);

                        me.view.showPaymentMethodError();
                        TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_METHOD_FORM_SHOWED', me.transactionId, 'method: onErrorResponse PaymentFormWidget.v2');
                    } catch (error) {
                        console.error('❌ Error renderizando UI de error v2:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'ERROR_UI_RENDER_FAILED_V2', me.transactionId, 'method: onErrorResponse PaymentFormWidget.v2');
                        throw error;
                    }
                } else {
                    console.warn('⚠️ No se encontró container para mostrar error v2');
                    TrackerHelper.trackEventVariable('ERROR', 'CONTAINER_NOT_FOUND_V2', me.transactionId, 'method: onErrorResponse PaymentFormWidget.v2');
                }
            } catch (error) {
                console.error('❌ Error manipulando DOM en onErrorResponse v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'DOM_MANIPULATION_FAILED_V2', me.transactionId, 'method: onErrorResponse PaymentFormWidget.v2',{
                    error: error.message || error
                });
                throw error;
            }
            
            if (me.listeners.afterPay && typeof me.listeners.afterPay === 'function') {
                try {
                    let responseListener = {};
                    responseListener['success'] = responseData['success'];
                    if (typeof responseData['message'] === 'object') {
                        responseListener['message'] =
                            responseData['message'].text ||
                            responseData['message'].message ||
                            JSON.stringify(responseData['message']) ||
                            'Error al procesar la transacción';
                    } else {
                        responseListener['message'] = responseData['message'] || 'Error al procesar la transacción';
                    }
                    me.listeners.afterPay(responseListener);
                } catch (error) {
                    console.error('❌ Error llamando afterPay listener v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AFTERPAY_LISTENER_FAILED_V2', me.transactionId, 'method: onErrorResponse PaymentFormWidget.v2',{
                        error: error.message || error
                    });
                    throw error;
                }
            }
            
            try {
                throw new EpagoMessageType(responseData.message.code, responseData.message.message);
            } catch (error) {
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en onErrorResponse v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'ONERRORRESPONSE_FAILED_V2', me.transactionId, 'method: onErrorResponse PaymentFormWidget.v2',{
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
        // Método render sin tracking redundante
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

                // 🚩 Forzar flujo directo a formulario de tarjeta en modo VALIDATE
                console.log(this.mode);
                
                if (this.mode === 'VALIDATE') {
                    try {
                        // Forzar el método de pago correcto para registro de tarjeta
                        if (this.transaction.payment) {
                            this.transaction.payment.paymentMethod = 'Card-Register';
                        } else {
                            this.transaction.payment = { paymentMethod: 'Card-Register' };
                        }
                        console.log('🚩 SDK VALIDATE payment:', this.transaction.payment);
                        var brands = [];
                        for (let brand of this.transaction.settings.brands) {
                            if (brand !== 'AGORAWEB') {
                                brands.push(brand);
                            }
                        }
                        this.transaction.settings.brands = brands;
                        this.showPaymentFormView(containerEl, brands);
                        return;
                    } catch (error) {
                        console.error('❌ Error en modo VALIDATE:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'VALIDATE_MODE_FAILED', this.transactionId, 'method: resolveProcessors PaymentFormWidget.v2',{
                            error: error.message || error
                        });
                        throw error;
                    }
                }

                    if (containerEl) {
                        try {
                            DOMHelper.clearElement(containerEl);
                            if (this.typography) {
                                UtilHelper.applyTypography(containerEl, this.typography);
                            }
                        } catch (error) {
                        console.error('❌ Error limpiando container v2:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'CONTAINER_CLEAR_FAILED_V2', this.transactionId, 'method: resolveProcessors PaymentFormWidget.v2',{
                            error: error.message || error
                        });
                        throw error;
                    }
                    
                    if (processorFeatures) {
                        try {
                            this.addProcessorLibraries(containerEl, processorFeatures);
                        } catch (error) {
                            console.error('❌ Error agregando librerías de procesador v2:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'PROCESSOR_LIBRARIES_ADD_FAILED_V2', this.transactionId, 'method: resolveProcessors PaymentFormWidget.v2',{
                                error: error.message || error
                            });
                            throw error;
                        }
                    }

                    // Declarar paymentMethods fuera de try-catch para que esté disponible después
                    let paymentMethods;
                    
                    try {
                        // let paymentMethods = this.transaction.settings.paymentMethods;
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
                        console.error('❌ Error resolviendo métodos de pago v2:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHODS_RESOLVE_FAILED_V2', this.transactionId, 'method: resolveProcessors PaymentFormWidget.v2',{
                            error: error.message || error
                        });
                        throw error;
                    }
                    
                    // Si es cardRegistered=true, mostrar directamente el formulario de tarjeta
                    if (this.isCardRegistered) {
                        try {
                            console.log('⚠️ PaymentFormWidget.v2 - Redirigiendo a formulario de tarjeta porque isCardRegistered es true');
                            var brands = [];
                            for (let brand of this.transaction.settings.brands) {
                                if (brand !== 'AGORAWEB') {
                                    brands.push(brand);
                                }
                            }
                            this.transaction.settings.brands = brands;
                            this.showPaymentFormView(containerEl, brands);
                            return;
                        } catch (error) {
                            console.error('❌ Error mostrando formulario de tarjeta registrada:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'CARD_FORM_SHOW_FAILED_V2', this.transactionId, 'method: resolveProcessors PaymentFormWidget.v2',{
                                error: error.message || error
                            });
                            throw error;
                        }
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
                            this.showPaymentFormView(containerEl, brands);
                        } catch (error) {
                            console.error('❌ Error mostrando formulario de pago único v2:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_FORM_SHOW_FAILED_V2', this.transactionId, 'method: resolveProcessors PaymentFormWidget.v2',{
                                error: error.message || error
                            });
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
                            // this.processors = paymentMethods;
                            this.bindMethodForm(formContainerEl);
                            DOMHelper.appendNode(containerEl, formContainerEl);
                        } catch (error) {
                            console.error('❌ Error mostrando formulario de métodos de pago v2:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHOD_FORM_SHOW_FAILED_V2', this.transactionId, 'method: resolveProcessors PaymentFormWidget.v2',{
                                error: error.message || error
                            });
                            throw error;
                        }
                    }
                    if (this.typography) {
                        UtilHelper.applyTypography(containerEl, this.typography);
                    }
                } else {
                    console.warn('⚠️ No se encontró container para resolveProcessors v2');
                    TrackerHelper.trackEventVariable('ERROR', 'CONTAINER_NOT_FOUND_V2', this.transactionId, 'method: resolveProcessors PaymentFormWidget.v2',{
                        error: error.message || error
                    });
                }
            } catch (error) {
                console.error('❌ Error manipulando DOM en resolveProcessors v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'DOM_MANIPULATION_FAILED_V2', this.transactionId, 'method: resolveProcessors PaymentFormWidget.v2',{
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en resolveProcessors v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'RESOLVEPROCESSORS_FAILED_V2', this.transactionId, 'method: resolveProcessors PaymentFormWidget.v2',{
                error: error.message || error
            });
            throw error;
        }
    }

    showPaymentFormView(containerEl, brands) {
        try {
            let payButtonText = 'Continuar';
            try {
                if (this.mode == 'STANDAR') {
                    const amountOnlyText = this.numberWithCommas(this.amount);
                    payButtonText = this.currencySymbol ? `${this.currencySymbol} ${amountOnlyText}` : `${amountOnlyText} (${this.currencyCode})`;
                    payButtonText = `Pagar ${payButtonText}`;
                }
            } catch (error) {
                console.error('❌ Error configurando texto del botón de pago:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_BUTTON_TEXT_SET_FAILED', this.transactionId, 'method: showPaymentFormView');
                throw error;
            }

            switch (brands[0]) {
                case 'AGORAWEB':
                    try {
                        // var FormPanelTemplate = FormPanelTemplateAPP;
                        var FormPanelTemplate = this.payDirect ? FormPanelTemplateAPPDIRECT : FormPanelTemplateAPP;
                        var formPanelTemplateWithMessages = DOMHelper.parseMessages(FormPanelTemplate, this.localeService);
                        var formEl = DOMHelper.createElementFromString(formPanelTemplateWithMessages);

                        var formContainerEl = document.createElement('div');
                        DOMHelper.appendNodes(formContainerEl, formEl);

                        if (this.payDirect) {
                            this.bindAppForm(formContainerEl);
                            DOMHelper.appendNode(containerEl, formContainerEl);
                        }
                        else {
                            this.bindAppForm(formContainerEl);
                            DOMHelper.appendNode(containerEl, formContainerEl);
                            this.view.setPayButtonText(payButtonText);
                        }
                        if (this.typography) {
                            UtilHelper.applyTypography(containerEl, this.typography);
                        }
                        TrackerHelper.trackEventVariable('SUCCESS', 'AGORAWEB_FORM_SHOWED', this.transactionId, 'method: showPaymentFormView');
                    } catch (error) {
                        console.error('❌ Error mostrando formulario AGORAWEB v2:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'AGORAWEB_FORM_FAILED_V2', this.transactionId, 'method: showPaymentFormView');
                        throw error;
                    }
                    break;
                default:
                    try {
                        
                        var isIntegrationMode1 = this.transaction && 
                            this.transaction.order && 
                            (this.transaction.order.integrationMode === 1 || 
                             this.transaction.order.integrationMode === "1" || 
                             String(this.transaction.order.integrationMode).toLowerCase() === "1");
                        
                        var useFlutterCardForm = isIntegrationMode1 || this.mode === 'VALIDATE';
                        
                        var FormPanelTemplate;
                        if (useFlutterCardForm) {
                            FormPanelTemplate = FormPanelTemplateCARDVALIDATEFLUTTER;
                            TrackerHelper.trackEventVariable('INFO', 'USING_FLUTTER_TEMPLATE', this.transactionId, 'method: showPaymentFormView', { mode: this.mode, validate: this.mode === 'VALIDATE' });
                        } else {
                            FormPanelTemplate = this.payDirect ? FormPanelTemplateCARDDIRECT : FormPanelTemplateCARD;
                        }
                        
                        if (containerEl) {
                            containerEl.innerHTML = '';
                        }
                        
                        var formPanelTemplateWithMessages = DOMHelper.parseMessages(FormPanelTemplate, this.localeService);
                        var formEl = DOMHelper.createElementFromString(formPanelTemplateWithMessages);
                        
                        var hasIntegrationMode1Class = formEl.querySelector && formEl.querySelector('[epago-identifier="epago-body"].integration-mode-1');

                        var formContainerEl = document.createElement('div');
                        DOMHelper.appendNodes(formContainerEl, formEl);

                        if (this.payDirect) {
                            this.bindCardForm(formContainerEl, useFlutterCardForm);
                            DOMHelper.appendNode(containerEl, formContainerEl);
                        }
                        else {
                            this.bindCardForm(formContainerEl, useFlutterCardForm);
                            DOMHelper.appendNode(containerEl, formContainerEl);
                            if (this.view && this.view.setPayButtonText) {
                                this.view.setPayButtonText(payButtonText);
                            }
                        }
                        
                        var insertedIntegrationMode1 = containerEl.querySelector && containerEl.querySelector('[epago-identifier="epago-body"].integration-mode-1');
                        if (this.typography) {
                            UtilHelper.applyTypography(containerEl, this.typography);
                        }
                        TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_FORM_SHOWED', this.transactionId, 'method: showPaymentFormView');
                    } catch (error) {
                        console.error('❌ Error mostrando formulario CARD v2:', error);
                        TrackerHelper.trackEventVariable('ERROR', 'CARD_FORM_FAILED_V2', this.transactionId, 'method: showPaymentFormView');
                        throw error;
                    }
            }
        } catch (error) {
            console.error('❌ Error crítico en showPaymentFormView v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'SHOWPAYMENTFORMVIEW_FAILED_V2', this.transactionId, 'method: showPaymentFormView');
            throw error;
        }
    }

    numberWithCommas(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    addProcessorLibraries(containerEl, processorFeatures) {
        if (processorFeatures && processorFeatures.lib) {
            var scriptEl = document.createElement('script');
            scriptEl.setAttribute('src', processorFeatures.lib);
            DOMHelper.appendNode(containerEl, scriptEl);
        }
    }

    bindMethodForm(formElement) {
        try {
            this.view = new PaymentMethodFormView_v2({
                mode: this.mode,
                transactionId: this.transactionId,
                coreVersion: this.coreVersion,
                threedsVersion: this.threedsVersion,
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
                maxWaitTimer: this.maxWaitTimer,
                identifierOrder: this.identifierOrder,
                hashingPaymentApp: this.hashingPaymentApp,
            });
            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_METHOD_VIEW_CREATED_V2', this.transactionId, 'method: bindMethodForm');
            
            try {
                this.view.initializer();
            } catch (error) {
                console.error('❌ Error inicializando PaymentMethodFormView v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHOD_VIEW_INIT_FAILED_V2', this.transactionId, 'method: bindMethodForm');
                throw error;
            }
        } catch (error) {
            console.error('❌ Error creando PaymentMethodFormView v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHOD_VIEW_CREATION_FAILED_V2', this.transactionId, 'method: bindMethodForm');
            throw error;
        }
    }
    bindAppForm(formElement) {
        try {
            this.view = new PaymentAppFormView_v2({
                mode: this.mode,
                transactionId: this.transactionId,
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
                payDirect: this.payDirect,
                maxWaitTimer: this.maxWaitTimer,
                identifierOrder: this.identifierOrder,
                hidePayButton: this.hidePayButton,
            });
            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_APP_VIEW_CREATED_V2', this.transactionId, 'method: bindAppForm');
            
            try {
                this.view.initializer();
                TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_APP_VIEW_INITIALIZED_V2', this.transactionId, 'method: bindAppForm');
            } catch (error) {
                console.error('❌ Error inicializando PaymentAppFormView v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_VIEW_INIT_FAILED_V2', this.transactionId, 'method: bindAppForm');
                throw error;
            }
        } catch (error) {
            console.error('❌ Error creando PaymentAppFormView v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_APP_VIEW_CREATION_FAILED_V2', this.transactionId, 'method: bindAppForm');
            throw error;
        }
    }
    bindCardForm(formElement, useFlutterCardForm) {
        try {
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
                    installments: this.installments,
                    maxWaitTimer: this.maxWaitTimer,
                    identifierOrder: this.identifierOrder,
                    hashingPaymentApp: this.hashingPaymentApp,
                });
                TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_VIEW_FLUTTER_CREATED_V2', this.transactionId, 'method: bindCardForm', { mode: this.mode });
            } else {
                // Usar la vista estándar
                this.view = new PaymentCardFormView_v2({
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
                    installments: this.installments,
                    maxWaitTimer: this.maxWaitTimer,
                    identifierOrder: this.identifierOrder,
                    hashingPaymentApp: this.hashingPaymentApp,
                });
                TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_VIEW_CREATED_V2', this.transactionId, 'method: bindCardForm');
            }
            
            try {
                this.view.initializer();
                TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_CARD_VIEW_INITIALIZED_V2', this.transactionId, 'method: bindCardForm');
            } catch (error) {
                console.error('❌ Error inicializando PaymentCardFormView v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_VIEW_INIT_FAILED_V2', this.transactionId, 'method: bindCardForm');
                throw error;
            }
        } catch (error) {
            console.error('❌ Error creando PaymentCardFormView v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_CARD_VIEW_CREATION_FAILED_V2', this.transactionId, 'method: bindCardForm');
            throw error;
        }
    }

    perform_pay_app_noform(containerSelector, payment) {
        try {
            try {
                this.payDirect = true;
                this.transaction.payment = payment;
                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_DIRECT_CONFIGURED', this.transactionId, 'method: perform_pay_app_noform');
            } catch (error) {
                console.error('❌ Error configurando payDirect en perform_pay_app_noform:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_DIRECT_CONFIG_FAILED', this.transactionId, 'method: perform_pay_app_noform');
                throw error;
            }
            
            try {
                this.getSettings(containerSelector);
                TrackerHelper.trackEventVariable('SUCCESS', 'GET_SETTINGS_CALLED', this.transactionId, 'method: perform_pay_app_noform');
            } catch (error) {
                console.error('❌ Error llamando getSettings en perform_pay_app_noform:', error);
                TrackerHelper.trackEventVariable('ERROR', 'GET_SETTINGS_FAILED', this.transactionId, 'method: perform_pay_app_noform');
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en perform_pay_app_noform:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PERFORM_PAY_APP_NOFORM_FAILED', this.transactionId, 'method: perform_pay_app_noform');
            throw error;
        }
    }

    submit() {
        try {
            if (!this.view || typeof this.view.triggerPay !== 'function') {
                const error = new Error('submit() solo está disponible cuando el formulario de tarjeta está visible. Asegúrate de haber seleccionado Tarjetas como método de pago.');
                TrackerHelper.trackEventVariable('ERROR', 'SUBMIT_VIEW_NOT_READY', this.transactionId, 'method: submit PaymentFormWidget.v2');
                throw error;
            }
            this.view.triggerPay();
            TrackerHelper.trackEventVariable('SUCCESS', 'SUBMIT_TRIGGERED', this.transactionId, 'method: submit PaymentFormWidget.v2');
        } catch (error) {
            console.error('❌ Error en submit v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'SUBMIT_FAILED', this.transactionId, 'method: submit PaymentFormWidget.v2', { error: error.message || error });
            throw error;
        }
    }

    pay_direct(containerSelector, payment) {
        try {
            try {
                this.payDirect = true;
                this.transaction.payment = payment;
                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_DIRECT_CONFIGURED', this.transactionId, 'method: pay_direct');
            } catch (error) {
                console.error('❌ Error configurando payDirect en pay_direct:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_DIRECT_CONFIG_FAILED', this.transactionId, 'method: pay_direct');
                throw error;
            }
            
            try {
                this.getSettings(containerSelector);
                TrackerHelper.trackEventVariable('SUCCESS', 'GET_SETTINGS_CALLED', this.transactionId, 'method: pay_direct');
            } catch (error) {
                console.error('❌ Error llamando getSettings en pay_direct:', error);
                TrackerHelper.trackEventVariable('ERROR', 'GET_SETTINGS_FAILED', this.transactionId, 'method: pay_direct');
                throw error;
            }
        } catch (error) {
            console.error('❌ Error crítico en pay_direct:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_DIRECT_FAILED', this.transactionId, 'method: pay_direct');
            throw error;
        }
    }
}

const DEFAULT_CONTAINER_SELECTOR = '.epago-container';

