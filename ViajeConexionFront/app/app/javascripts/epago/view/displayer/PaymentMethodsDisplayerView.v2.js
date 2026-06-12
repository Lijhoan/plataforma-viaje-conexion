import DOMHelper from "../../helpers/DOMHelper";
import ObjectHelper from "../../helpers/ObjectHelper";
import ActionButtonView from "../button/ActionButtonView";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class PaymentMethodsDisplayerView {

    constructor(config) {
        try {
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
                this.listeners = config.listeners;
            } catch (error) {
                console.error('❌ Error mezclando configuración en PaymentMethodsDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHODS_DISPLAYER_V2_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor PaymentMethodsDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                if (this.config.paymentForm) {
                    this.paymentForm = config.paymentForm;
                    this.localeService = this.paymentForm.localeService;
                } else {
                    throw Error('PaymentMethodsDisplayerView paymentForm is required in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando paymentForm en PaymentMethodsDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHODS_DISPLAYER_V2_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor PaymentMethodsDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                this.containerEl = DOMHelper.querySingleElement(
                    this.paymentForm.formElement,
                    this.config.selectors.container
                );
                this.formMethodsEl = DOMHelper.querySingleElement(
                    this.containerEl,
                    this.config.selectors.formMethods
                );
                this.globalWrapperEl = this.paymentForm.wrapper;
            } catch (error) {
                console.error('❌ Error consultando elementos en PaymentMethodsDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHODS_DISPLAYER_V2_ELEMENTS_QUERY_FAILED', config.transactionId, 'method: constructor PaymentMethodsDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                this.elements = {};
            } catch (error) {
                console.error('❌ Error inicializando PaymentMethodsDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHODS_DISPLAYER_V2_INIT_FAILED', config.transactionId, 'method: constructor PaymentMethodsDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_METHODS_DISPLAYER_V2_CONSTRUCTOR_COMPLETED', config.transactionId, 'method: constructor PaymentMethodsDisplayerView.v2', {
                hasPaymentForm: !!this.paymentForm,
                hasLocaleService: !!this.localeService,
                hasContainerEl: !!this.containerEl
            });
        } catch (error) {
            console.error('❌ Error en constructor de PaymentMethodsDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHODS_DISPLAYER_V2_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor PaymentMethodsDisplayerView.v2', {
                error: error.message || error,
                hasPaymentForm: !!config.paymentForm
            });
            throw error;
        }
    }
    // getEl() {
    //     return this.containerEl;
    // }
    // initActionButton() {
    //     var me = this;
    //     me.actionButton = new ActionButtonView({
    //         containerView: me,
    //         listeners: {
    //             doAction: function () {
    //                 // me.clear();
    //                 me.onAction();
    //             }
    //         }
    //     });
    // }
    // onAction() {
    //     var me = this,
    //         config = me.config,
    //         listeners = config.listeners ? config.listeners : {},
    //         doAction = listeners.doAction ? listeners.doAction : ObjectHelper.emptyFunction;
    //     var methodRadioEl = DOMHelper.querySingleElement(
    //         me.formMethodsEl,
    //         me.config.selectors.methodRadio
    //     );
    //     var paymentMethod = methodRadioEl.value.split('|')[0];
    //     var paymentProcessor = methodRadioEl.value.split('|')[1];
    //     doAction(paymentMethod, paymentProcessor);
    // }
    bindElement(elementIdentifier) {
        var element = DOMHelper.querySingleElement(
            this.formMethodsEl,
            this.config.selectors[elementIdentifier]
        );
        if (element) {
            this.elements[elementIdentifier] = element;
        }
    }
    clear(me) {
        DOMHelper.removeClass(me.globalWrapperEl, 'response-mode'); // modo de respuesta en main.css
        DOMHelper.removeClass(me.globalWrapperEl, 'responsebank-mode'); // modo de respuesta en main.css
        DOMHelper.clearElement(me.formMethodsEl);
    }
    setProcessors(processors) {
        this.processors = processors;
    }
    setBrands(brands) {
        this.brands = brands;
    }
    hide() {
        var me = this;
        DOMHelper.removeClass(me.globalWrapperEl, 'methods-mode');
        DOMHelper.addClass(me.globalWrapperEl, 'methods-mode-hide'); // modo de respuesta en main.css
    }
    show() {
        try {
            if (this.processors) {
                var me = this;

                try {
                    this.clear(me);
                    DOMHelper.addClass(me.globalWrapperEl, 'methods-mode'); // modo de respuesta en main.css
                } catch (error) {
                    console.error('❌ Error limpiando y configurando modo en show de PaymentMethodsDisplayerView.v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHODS_V2_SHOW_CLEAR_AND_MODE_FAILED', me.transactionId, 'method: show PaymentMethodsDisplayerView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }

                // var processorSortOrder = ['DFPROC', 'NIUBIZ', 'IZIPAY', 'KUSHKI', 'PAGOEFECTIVO', 'KASHIO', 'AGORA', 'DUMMY'];
                // this.processors.sort(function (a, b) {
                //     return processorSortOrder.indexOf(a.processorIdentifier.processor.code) - processorSortOrder.indexOf(b.processorIdentifier.processor.code);
                // });

                try {
                    for (let [index, processor] of this.processors.entries()) {
                var methodWrapperEl = DOMHelper.createElementFromString('<div epago-identifier="method-wrapper"></div>');

                var methodGroupEl = DOMHelper.createElementFromString('<div epago-identifier="method-group"></div>');

                // CREA INPUT Y LABEL PARA RADIOBUTTON
                // var methodValue = processor.brands[0] === 'BANKS' ? `BANKS|${processor.token}` : `CARDS|${processor.token}`;
                var checkedValue = index === 0 ? 'checked' : '';
                var inputMethodEl = DOMHelper.createElementFromString(`<input epago-identifier="payment-method" id='${processor.token}' name='radio' type='radio' value='${processor.token}' ${checkedValue}></input>`);

                methodGroupEl[0].appendChild(inputMethodEl[0]);
                var labelMethodEl = DOMHelper.createElementFromString(`<label for='${processor.token}'></label>`);

                var methodProcessorEl = DOMHelper.createElementFromString('<div epago-identifier="method-processor"></div>');
                DOMHelper.addClass(methodProcessorEl[0], processor.token);

                var paymentButtonContainerEl = DOMHelper.createElementFromString('<div epago-identifier="method-container"></div>');

                // if (processor.brands[0] === 'BANKS') {
                //     var methodLabel = processor.name;
                //     var paymentButtonLabelEl = DOMHelper.createElementFromString('<div epago-identifier="method-label"></div>');
                //     DOMHelper.appendNode(paymentButtonLabelEl[0], methodLabel);

                //     var paymentButtonImageEl = DOMHelper.createElementFromString('<div epago-identifier="method-bank-image"></div>');

                //     DOMHelper.appendNode(paymentButtonContainerEl[0], paymentButtonLabelEl[0]);
                //     DOMHelper.appendNode(paymentButtonContainerEl[0], paymentButtonImageEl[0]);
                // }
                // else if (processor.brands[0] === 'AGORAWEB') {
                //     var methodLabel = processor.name;
                //     var paymentButtonLabelEl = DOMHelper.createElementFromString('<div epago-identifier="method-label"></div>');
                //     DOMHelper.appendNode(paymentButtonLabelEl[0], methodLabel);

                //     var paymentButtonImageEl = DOMHelper.createElementFromString('<div epago-identifier="method-app-image"></div>');

                //     DOMHelper.appendNode(paymentButtonContainerEl[0], paymentButtonLabelEl[0]);
                //     DOMHelper.appendNode(paymentButtonContainerEl[0], paymentButtonImageEl[0]);
                // }
                // else {
                //     var methodLabel = processor.name;
                //     var paymentButtonLabelEl = DOMHelper.createElementFromString('<div epago-identifier="method-label"></div>');
                //     DOMHelper.appendNode(paymentButtonLabelEl[0], methodLabel);

                //     var paymentCardContainerEl = DOMHelper.createElementFromString('<div epago-identifier="method-card-container"></div>');

                //     // Actualizar brands
                //     this.brands = ['VISA', 'MSCD', 'AMEX', 'DINC'];
                //     var brands = [];
                //     for (let brand of this.brands) {
                //         var brandSearch = processor.brands.find(brandEl => brandEl === brand);
                //         if (brandSearch) {
                //             brands.push(brandSearch);
                //         }
                //     }
                //     var brandSortOrder = ['VISA', 'MSCD', 'AMEX', 'DINC'];
                //     brands.sort(function (a, b) {
                //         return brandSortOrder.indexOf(a.code) - brandSortOrder.indexOf(b.code);
                //     });

                //     for (let brand of brands) {
                //         var paymentButtonImageEl = DOMHelper.createElementFromString('<div epago-identifier="method-card-image"></div>');
                //         DOMHelper.addClass(paymentButtonImageEl[0], brand);

                //         DOMHelper.appendNode(paymentCardContainerEl[0], paymentButtonImageEl[0]);
                //     }

                //     DOMHelper.appendNode(paymentButtonContainerEl[0], paymentButtonLabelEl[0]);
                //     DOMHelper.appendNode(paymentButtonContainerEl[0], paymentCardContainerEl[0]);
                // }
                var methodLabel = processor.name;
                // var paymentButtonLabelEl = DOMHelper.createElementFromString('<div epago-identifier="method-label"></div>');
                var paymentButtonLabelEl = DOMHelper.createElementFromString(`<div epago-identifier="payment-method"></div>`);
                DOMHelper.appendNode(paymentButtonLabelEl[0], methodLabel);

                var paymentButtonImageEl = DOMHelper.createElementFromString(`<div epago-identifier="image-payment-method" class="${processor.token}"></div>`);

                DOMHelper.appendNode(paymentButtonContainerEl[0], paymentButtonLabelEl[0]);
                DOMHelper.appendNode(paymentButtonContainerEl[0], paymentButtonImageEl[0]);


                DOMHelper.appendNode(methodProcessorEl[0], paymentButtonContainerEl[0]);
                labelMethodEl[0].appendChild(methodProcessorEl[0]);
                methodGroupEl[0].appendChild(labelMethodEl[0]);
                        DOMHelper.appendNode(methodWrapperEl[0], methodGroupEl[0]);
                        DOMHelper.appendNode(me.formMethodsEl, methodWrapperEl[0]);
                        me.visible = true;
                    }

                    TrackerHelper.trackEventVariable('SUCCESS', 'PAYMENT_METHODS_V2_PROCESSORS_PROCESSED', me.transactionId, 'method: show PaymentMethodsDisplayerView.v2', {
                        processorsCount: this.processors.length,
                        visible: me.visible
                    });
                } catch (error) {
                    console.error('❌ Error procesando procesadores en show de PaymentMethodsDisplayerView.v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHODS_V2_PROCESSORS_PROCESSING_FAILED', me.transactionId, 'method: show PaymentMethodsDisplayerView.v2', {
                        error: error.message || error,
                        processorsCount: this.processors ? this.processors.length : 0
                    });
                    throw error;
                }

                // me.initActionButton();
            } else {
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHODS_V2_SHOW_NO_PROCESSORS', this.transactionId, 'method: show PaymentMethodsDisplayerView.v2', {
                    hasProcessors: !!this.processors
                });
            }
        } catch (error) {
            console.error('❌ Error en show de PaymentMethodsDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHODS_V2_SHOW_FAILED', this.transactionId, 'method: show PaymentMethodsDisplayerView.v2', {
                error: error.message || error,
                hasProcessors: !!this.processors
            });
            throw error;
        }
    }
    getPaymentMethod() {
        try {
            var me = this;
            try {
                var methodRadioEl = DOMHelper.querySingleElement(
                    me.formMethodsEl,
                    me.config.selectors.paymentMethod
                );
            } catch (error) {
                console.error('❌ Error consultando elemento radio en getPaymentMethod de PaymentMethodsDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHODS_V2_RADIO_ELEMENT_QUERY_FAILED', me.transactionId, 'method: getPaymentMethod PaymentMethodsDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                var paymentMethod = methodRadioEl.value;
                return paymentMethod;
            } catch (error) {
                console.error('❌ Error obteniendo valor del método de pago en PaymentMethodsDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHODS_V2_GET_PAYMENT_METHOD_VALUE_FAILED', me.transactionId, 'method: getPaymentMethod PaymentMethodsDisplayerView.v2', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en getPaymentMethod de PaymentMethodsDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAYMENT_METHODS_V2_GET_PAYMENT_METHOD_FAILED', this.transactionId, 'method: getPaymentMethod PaymentMethodsDisplayerView.v2', {
                error: error.message || error
            });
            throw error;
        }
    }
}
const DEFAULT_CONFIG = {
    selectors: {
        container: '[epago-identifier=payment-methods-container]',
        formMethods: '[epago-identifier=payment-methods]',
        actionButton: '[epago-identifier=action-button]',
        paymentMethod: '[epago-identifier=payment-method]:checked',
    }
}