import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import ActionButtonView from "../button/ActionButtonView";
import TrackerHelper from "../../helpers/TrackerHelper";

export default class ResponseDisplayerView {

    constructor(config) {
        try {
            try {
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
                this.listeners = config.listeners;           
            } catch (error) {
                console.error('❌ Error mezclando configuración en ResponseDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DISPLAYER_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                if (this.config.paymentForm) {
                    this.paymentForm = config.paymentForm;
                    this.localeService = this.paymentForm.localeService;
                } else {
                    throw Error('ResponseDisplayerView paymentForm is required in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando paymentForm en ResponseDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DISPLAYER_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                this.containerEl = DOMHelper.querySingleElement(
                    this.paymentForm.formElement,
                    this.config.selectors.container
                );
                this.globalWrapperEl = this.paymentForm.wrapper;
            } catch (error) {
                console.error('❌ Error consultando elementos en ResponseDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DISPLAYER_ELEMENTS_QUERY_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                this.elements = {};
                this.initializer();
            } catch (error) {
                console.error('❌ Error inicializando ResponseDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DISPLAYER_INIT_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en constructor de ResponseDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DISPLAYER_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor', {
                error: error.message || error,
                hasPaymentForm: !!config.paymentForm
            });
            throw error;
        }
    }
    getEl() {
        return this.containerEl;
    }
    initActionButton() {
        var me = this;
        if (!me.actionButton) {
            me.actionButton = new ActionButtonView({
                containerView: me,
                listeners: {
                    doAction: function () {
                        // me.clear();
                        me.onAction();
                    }
                }
            });
        }
    }
    onAction() {
        try {
            var me = this,
                config = me.config,
                listeners = config.listeners ? config.listeners : {},
                doAction = listeners.doAction ? listeners.doAction : ObjectHelper.emptyFunction;

            try {
                doAction(this.responseType, this.paymentMethod);
            } catch (error) {
                console.error('❌ Error ejecutando acción en ResponseDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_ACTION_EXECUTION_FAILED', me.transactionId, 'method: onAction', {
                    responseType: me.responseType,
                    paymentMethod: me.paymentMethod,
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en onAction de ResponseDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_ACTION_FAILED', this.transactionId, 'method: onAction', {
                error: error.message || error,
                responseType: this.responseType,
                paymentMethod: this.paymentMethod
            });
            throw error;
        }
    }
    initializer() {
        this.bindElement('responseWrapper');
        this.bindElement('titleValue');
        this.bindElement('checkMarckValue');
        this.bindElement('orderNumberLabel');
        this.bindElement('orderNumberValue');
        this.bindElement('paymentMethodLabel');
        this.bindElement('paymentMethodValue');
        this.bindElement('paymentAmountLabel');
        this.bindElement('paymentAmountValue');
        this.bindElement('paymentDateLabel');
        this.bindElement('paymentDateValue');
        this.bindElement('paymentResultLabel');
        this.bindElement('paymentResultValue');
        this.bindElement('actionButton');
        this.paymentMethod = 'CARDS';
    }
    bindElement(elementIdentifier) {
        var element = DOMHelper.querySingleElement(
            this.containerEl,
            this.config.selectors[elementIdentifier]
        );
        if (element) {
            this.elements[elementIdentifier] = element;
        }
    }
    clear(me) {
        try {

            try {
                DOMHelper.clearElement(me.elements.titleValue);
                // this.actionButton = null;
                DOMHelper.removeAttribute(me.globalWrapperEl, 'class');
                DOMHelper.removeAttribute(me.elements.responseWrapper, 'class');
                // Limpiar contenedor del motivo de denegación si existe
                var denialReasonContainer = DOMHelper.querySingleElement(me.containerEl, '[epago-identifier=denial-reason-container]');
                if (denialReasonContainer && denialReasonContainer.parentElement) {
                    denialReasonContainer.parentElement.removeChild(denialReasonContainer);
                }
                // Remover clase de título rojo si existe
                DOMHelper.removeClass(me.elements.titleValue, 'warning-title-red');
            } catch (error) {
                console.error('❌ Error limpiando elementos wrapper en ResponseDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_CLEAR_WRAPPER_FAILED', me.transactionId, 'method: clear', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                DOMHelper.clearElement(me.elements.orderNumberLabel);
                DOMHelper.clearElement(me.elements.orderNumberValue);
                DOMHelper.clearElement(me.elements.paymentMethodLabel);
                DOMHelper.clearElement(me.elements.paymentMethodValue);
                DOMHelper.clearElement(me.elements.paymentAmountLabel);
                DOMHelper.clearElement(me.elements.paymentAmountValue);
                DOMHelper.clearElement(me.elements.paymentDateLabel);
                DOMHelper.clearElement(me.elements.paymentDateValue);
                DOMHelper.clearElement(me.elements.paymentResultLabel);
                DOMHelper.clearElement(me.elements.paymentResultValue);
                DOMHelper.clearElement(me.elements.actionButton);
                
                var dateItem = me.elements.paymentDateLabel ? me.elements.paymentDateLabel.closest('[epago-container="fieldItem-response"]') : null;
                if (dateItem) {
                    DOMHelper.removeClass(dateItem, 'hidden');
                }
                var amountItem = me.elements.paymentAmountLabel ? me.elements.paymentAmountLabel.closest('[epago-container="fieldItem-response"]') : null;
                if (amountItem) {
                    DOMHelper.removeClass(amountItem, 'hidden');
                }
            } catch (error) {
                console.error('❌ Error limpiando elementos de contenido en ResponseDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_CLEAR_CONTENT_FAILED', me.transactionId, 'method: clear', {
                    error: error.message || error
                });
                throw error;
            }

        } catch (error) {
            console.error('❌ Error en clear de ResponseDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_CLEAR_FAILED', me.transactionId, 'method: clear', {
                error: error.message || error
            });
            throw error;
        }
    }
    setPaymentMethod(paymentMethod) {
        this.paymentMethod = paymentMethod;
    }
    show(responseType, message, transaction, responseData) {
        try {
            this.responseType = responseType;
            var me = this;


            try {
                this.clear(me);
            } catch (error) {
                console.error('❌ Error limpiando en show de ResponseDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_SHOW_CLEAR_FAILED', me.transactionId, 'method: show', {
                    responseType: responseType,
                    error: error.message || error
                });
                throw error;
            }

            var checkMarckDValue = '';
            var responseMessage = message;
            var paymentMethodLabel = '';
            var paymentMethod = '';
            var paymentDateLabel = '';
            var paymentDate = null;
            var paymentResultLabel = '';
            var paymentResult = '';
            var actionButtonLabel = '';
            var invalidOrderState = false; // Flag para el caso específico de invalid-order-state

            try {
                switch (responseType) {
            case 'success':
                try {
                    responseMessage = this.localeService.getMessage('FORM.RESPONSE.SUCCESS-MESSAGE');
                    checkMarckDValue = 'M14.1 27.2l7.1 7.2 16.7-16.8';
                    switch (this.paymentMethod) {
                        case 'APP':
                            paymentMethodLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-METHOD-APP');
                            paymentMethod = `${responseData.payment && responseData.payment.processor != null ? responseData.payment.processor : '-'}`;
                            break;
                        case 'CARDS':
                            paymentMethodLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-METHOD-CARD');
                            var successCard = responseData.payment && responseData.payment.card;
                            paymentMethod = successCard
                                ? `${successCard.bin || ''}******${successCard.lastPan || ''}`
                                : '-';
                            break;
                        case 'BANKS':
                            paymentMethodLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-METHOD-BANK');
                            paymentMethod = `${responseData.payment && responseData.payment.processor != null ? responseData.payment.processor : '-'}`;
                            break;
                    }
                    paymentDateLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-DATE');
                    paymentDate = responseData.result && responseData.result.processingTimestamp
                        ? new Date(responseData.result.processingTimestamp)
                        : new Date();
                    paymentResultLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-OPERATION-NUMBER');
                    paymentResult = ResponseDisplayerView.resolveSuccessOperationDisplay(responseData.result);
                    actionButtonLabel = this.localeService.getMessage('FORM.RESPONSE.PRINT-BUTTON');

                    TrackerHelper.trackEventVariable('SUCCESS', 'RESPONSE_SUCCESS_CASE_PROCESSED', me.transactionId, 'method: show', {
                        responseType: responseType,
                        paymentMethod: this.paymentMethod,
                        hasPaymentData: !!responseData.payment,
                        hasResult: !!responseData.result,
                        operationNumber: responseData.result && responseData.result.processorResult
                            ? responseData.result.processorResult.operationNumber
                            : null,
                        resolvedOperationDisplay: paymentResult
                    });
                } catch (error) {
                    console.error('❌ Error procesando caso success en ResponseDisplayerView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_SUCCESS_CASE_FAILED', me.transactionId, 'method: show', {
                        responseType: responseType,
                        paymentMethod: this.paymentMethod,
                        error: error.message || error
                    });
                    throw error;
                }
                break;
            case 'warning':
                try {
                    responseMessage = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-NOT-PROCESSED-MESSAGE');
                    checkMarckDValue = 'M 12,12 L 40,40 M 40,12 L 12,40';

                    // paymentMethodLabel = this.paymentMethod === 'BANKS' 
                    //     ? this.localeService.getMessage('FORM.RESPONSE.PAYMENT-METHOD-BANK') 
                    //     : this.localeService.getMessage('FORM.RESPONSE.PAYMENT-METHOD-CARD');
                    // paymentMethod = this.paymentMethod === 'BANKS' 
                    //     ? responseData.payment.paymentCode.processorCode 
                    //     : `${responseData.payment.card.bin}******${responseData.payment.card.lastPan}`;
                    switch (this.paymentMethod) {
                        case 'APP':
                            paymentMethodLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-METHOD-APP');
                            paymentMethod = `${responseData.payment && responseData.payment.processor ? responseData.payment.processor : 'not available'}`;
                            break;
                        case 'CARDS':
                            paymentMethodLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-METHOD-CARD');
                            paymentMethod = `${responseData.payment.card.bin}******${responseData.payment.card.lastPan}`;
                            break;
                        case 'BANKS':
                            paymentMethodLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-METHOD-BANK');
                            paymentMethod = `${responseData.payment.processor}`;
                            break;
                    }

                    paymentDateLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-DATE');
                    paymentDate = responseData.result && responseData.result.processingTimestamp ? new Date(responseData.result.processingTimestamp) : new Date();
                    paymentResultLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-DENIED-REASON');
                    paymentResult = responseData?.result?.processorResult?.message ?? this.localeService.getMessage('FORM.RESPONSE.DENIED-RESULT-MESSAGE');
                    actionButtonLabel = this.localeService.getMessage('FORM.RESPONSE.RETRY-BUTTON');

                    TrackerHelper.trackEventVariable('SUCCESS', 'RESPONSE_WARNING_CASE_PROCESSED', me.transactionId, 'method: show', {
                        responseType: responseType,
                        paymentMethod: this.paymentMethod,
                        hasPaymentData: !!responseData.payment,
                        hasResult: !!responseData.result,
                        deniedReason: responseData?.result?.processorResult?.message || 'default message'
                    });
                } catch (error) {
                    console.error('❌ Error procesando caso warning en ResponseDisplayerView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_WARNING_CASE_FAILED', me.transactionId, 'method: show', {
                        responseType: responseType,
                        paymentMethod: this.paymentMethod,
                        error: error.message || error
                    });
                    throw error;
                }
                break;
            case 'pending':
                try {
                    responseMessage = this.localeService.getMessage('FORM.RESPONSE.PENDING-MESSAGE');
                    checkMarckDValue = 'M13 26a2 2 0 1 0 4 0 2 2 0 1 0 -4 0z m11 0a2 2 0 1 0 4 0 2 2 0 1 0 -4 0z m11 0a2 2 0 1 0 4 0 2 2 0 1 0 -4 0z';
                    paymentMethodLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-METHOD-BANK');
                    paymentMethod = responseData.payment.paymentCode.processorCode;
                    paymentDateLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-EXPIRATION-DATE');
                    paymentDate = new Date(responseData.result.processorResult.paymentCode.expirationDate);
                    paymentResultLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-CODE');
                    paymentResult = responseData.result.processorResult.paymentCode.code;
                    actionButtonLabel = this.localeService.getMessage('FORM.RESPONSE.PRINT-BUTTON');

                    TrackerHelper.trackEventVariable('SUCCESS', 'RESPONSE_PENDING_CASE_PROCESSED', me.transactionId, 'method: show', {
                        responseType: responseType,
                        paymentMethod: this.paymentMethod,
                        hasPaymentData: !!responseData.payment,
                        hasResult: !!responseData.result,
                        paymentCode: responseData.result ? responseData.result.processorResult.paymentCode.code : null
                    });
                } catch (error) {
                    console.error('❌ Error procesando caso pending en ResponseDisplayerView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_PENDING_CASE_FAILED', me.transactionId, 'method: show', {
                        responseType: responseType,
                        paymentMethod: this.paymentMethod,
                        error: error.message || error
                    });
                    throw error;
                }
                break;
            case 'error':
                try {
                    responseMessage = this.localeService.getMessage('FORM.RESPONSE.ERROR-MESSAGE');
                    if (message == 'ERROR.PAYMENT.INVALID-ORDER-STATE') {
                        responseMessage = this.localeService.getMessage('FORM.RESPONSE.ERROR_INVALID_ORDER_STATE_MESSAGE');
                        invalidOrderState = true;
                        checkMarckDValue = 'M 26,12 L 38,32 L 14,32 Z M 26,18 L 26,24 M 26,27 L 26,28';
                    } else {
                        checkMarckDValue = 'M 12,12 L 40,40 M 40,12 L 12,40';
                    }

                    TrackerHelper.trackEventVariable('SUCCESS', 'RESPONSE_ERROR_CASE_PROCESSED', me.transactionId, 'method: show', {
                        responseType: responseType,
                        paymentMethod: this.paymentMethod,
                        hasMessage: !!message
                    });
                } catch (error) {
                    console.error('❌ Error procesando caso error en ResponseDisplayerView:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_ERROR_CASE_FAILED', me.transactionId, 'method: show', {
                        responseType: responseType,
                        paymentMethod: this.paymentMethod,
                        error: error.message || error
                    });
                    throw error;
                }
                break;
        }
            } catch (error) {
                console.error('❌ Error procesando switch en show de ResponseDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_SWITCH_PROCESSING_FAILED', me.transactionId, 'method: show', {
                    responseType: responseType,
                    paymentMethod: this.paymentMethod,
                    error: error.message || error
                });
                throw error;
            }

            try {
                DOMHelper.addClass(me.globalWrapperEl, this.paymentMethod === 'BANKS' ? 'responsebank-mode' : 'response-mode'); // modo de respuesta en main.css
                DOMHelper.addClass(me.elements.responseWrapper, responseType); // icon en main.css
                if (responseType === 'error' && invalidOrderState) {
                    DOMHelper.addClass(me.elements.responseWrapper, 'invalid-order-state');
                    DOMHelper.setAttribute(me.elements.checkMarckValue, 'stroke', '#FF8C00');
                    DOMHelper.setAttribute(me.elements.checkMarckValue, 'fill', 'none');
                    DOMHelper.setAttribute(me.elements.checkMarckValue, 'stroke-width', '2.5');
                    DOMHelper.setAttribute(me.elements.checkMarckValue, 'stroke-linecap', 'round');
                    DOMHelper.setAttribute(me.elements.checkMarckValue, 'stroke-linejoin', 'round');
                }
                if (responseType === 'warning') {
                    DOMHelper.addClass(me.elements.titleValue, 'warning-title-red');
                }
                DOMHelper.appendNode(me.elements.titleValue, responseMessage);
                DOMHelper.setAttribute(me.elements.checkMarckValue, 'd', checkMarckDValue);
            } catch (error) {
                console.error('❌ Error configurando elementos básicos en ResponseDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DOM_BASIC_ELEMENTS_FAILED', me.transactionId, 'method: show', {
                    responseType: responseType,
                    paymentMethod: this.paymentMethod,
                    error: error.message || error
                });
                throw error;
            }

            try {
                if (responseType === 'error') {
                    DOMHelper.appendNode(me.elements.actionButton, this.localeService.getMessage('FORM.RESPONSE.RETRY-BUTTON'));
                    TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_ERROR_BUTTON_SET', me.transactionId, {
                        responseType: responseType
                    });
                }
                else {
                    // Para warning, crear contenedor separado para el motivo de denegación
                    if (responseType === 'warning') {
                        // Crear contenedor separado para el motivo
                        var reasonContainerHtml = '<div epago-identifier="denial-reason-container" epago-container="denial-reason-box"><div epago-identifier="denial-reason-value"></div></div>';
                        var reasonContainerNodes = DOMHelper.createElementFromString(reasonContainerHtml);
                        var reasonContainer = reasonContainerNodes[0];
                        var reasonValueEl = DOMHelper.querySingleElement(reasonContainer, '[epago-identifier=denial-reason-value]');
                        
                        if (reasonValueEl) {
                            DOMHelper.appendNode(reasonValueEl, paymentResult);
                            reasonValueEl.style.fontWeight = 'bold';
                        }
                        
                        // Insertar el contenedor del motivo después del título
                        if (me.elements.titleValue && me.elements.titleValue.parentElement) {
                            var titleParent = me.elements.titleValue.parentElement;
                            var titleNextSibling = me.elements.titleValue.nextSibling;
                            if (titleNextSibling) {
                                titleParent.insertBefore(reasonContainer, titleNextSibling);
                            } else {
                                DOMHelper.appendChild(titleParent, reasonContainer);
                            }
                        }
                        
                        // Ocultar campos de Fecha y Monto
                        if (me.elements.paymentDateLabel && me.elements.paymentDateLabel.closest('[epago-container="fieldItem-response"]')) {
                            var dateItem = me.elements.paymentDateLabel.closest('[epago-container="fieldItem-response"]');
                            DOMHelper.addClass(dateItem, 'hidden');
                        }
                        if (me.elements.paymentAmountLabel && me.elements.paymentAmountLabel.closest('[epago-container="fieldItem-response"]')) {
                            var amountItem = me.elements.paymentAmountLabel.closest('[epago-container="fieldItem-response"]');
                            DOMHelper.addClass(amountItem, 'hidden');
                        }
                    }

                    DOMHelper.appendNode(me.elements.orderNumberLabel, this.localeService.getMessage('FORM.RESPONSE.ORDER-NUMBER'));
                    var hasValidTransaction = transaction && transaction.order;
                    var orderNumber = hasValidTransaction && transaction.order.number ? transaction.order.number : '-';
                    DOMHelper.appendNode(me.elements.orderNumberValue, orderNumber);
                    DOMHelper.appendNode(me.elements.paymentMethodLabel, paymentMethodLabel);
                    DOMHelper.appendNode(me.elements.paymentMethodValue, paymentMethod);

                    // Solo mostrar Monto y Fecha si no es warning
                    if (responseType !== 'warning') {
                        DOMHelper.appendNode(me.elements.paymentAmountLabel, this.localeService.getMessage('FORM.RESPONSE.PAYMENT-AMOUNT'));
                        var orderAmount = hasValidTransaction && transaction.order.amount != null ? transaction.order.amount : 0;
                        var orderCurrency = hasValidTransaction && transaction.order.currency ? transaction.order.currency : {};
                        var amountOnlyText = orderAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                        var amountText = orderCurrency.symbol ? `${orderCurrency.symbol} ${amountOnlyText}` : `${amountOnlyText} (${orderCurrency.code || ''})`;
                        DOMHelper.appendNode(me.elements.paymentAmountValue, amountText); // setea el mensaje de respuesta

                        DOMHelper.appendNode(me.elements.paymentDateLabel, paymentDateLabel);
                        var safeDateObj = paymentDate instanceof Date && !isNaN(paymentDate) ? paymentDate : new Date();
                        var paymentDateStr = ("0" + (safeDateObj.getDate())).slice(-2) + "/" + ("0" + (safeDateObj.getMonth() + 1)).slice(-2) + "/" + safeDateObj.getFullYear() + " " + ("0" + (safeDateObj.getHours())).slice(-2) + ":" + ("0" + (safeDateObj.getMinutes())).slice(-2);
                        DOMHelper.appendNode(me.elements.paymentDateValue, paymentDateStr); // setea el mensaje de respuesta
                    }
                    
                    // tracker de valores de defecto
                    if (!hasValidTransaction || !transaction.order.number || !transaction.order.amount || !transaction.order.currency) {
                        TrackerHelper.trackEventVariable('WARNING', 'RESPONSE_MISSING_TRANSACTION_DATA', me.transactionId, {
                            responseType: responseType,
                            paymentMethod: this.paymentMethod,
                            hasTransaction: !!transaction,
                            hasOrder: !!(transaction && transaction.order),
                            hasNumber: !!(hasValidTransaction && transaction.order.number),
                            hasAmount: !!(hasValidTransaction && transaction.order.amount != null),
                            hasCurrency: !!(hasValidTransaction && transaction.order.currency)
                        });
                    }

                    // (success) mostrar paymentResult al final
                    if (responseType !== 'warning') {
                        DOMHelper.appendNode(me.elements.paymentResultLabel, paymentResultLabel);
                        DOMHelper.appendNode(me.elements.paymentResultValue, paymentResult);
                    }

                    DOMHelper.appendNode(me.elements.actionButton, actionButtonLabel);
                }
            } catch (error) {
                console.error('❌ Error configurando elementos detallados en ResponseDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DETAILED_ELEMENTS_FAILED', me.transactionId, {
                    responseType: responseType,
                    paymentMethod: this.paymentMethod,
                    error: error.message || error
                });
                throw error;
            }

            try {
                me.initActionButton();
            } catch (error) {
                console.error('❌ Error inicializando botón de acción en ResponseDisplayerView:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_ACTION_BUTTON_INIT_FAILED', me.transactionId, 'method: show', {
                    responseType: responseType,
                    paymentMethod: this.paymentMethod,
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en show de ResponseDisplayerView:', error);
            TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_SHOW_FAILED', this.transactionId, 'method: show', {
                error: error.message || error,
                responseType: this.responseType,
                paymentMethod: this.paymentMethod
            });
            throw error;
        }
    }

    /**
     * Texto seguro para el bloque "número de operación" en pantalla de éxito.
     * Authorize / lista blanca puede devolver processorResult mínimo (sin operationNumber).
     */
    static resolveSuccessOperationDisplay(result) {
        if (!result) {
            return '-';
        }
        var pr = result.processorResult;
        if (!pr) {
            return result.message ? String(result.message) : '-';
        }
        if (pr.operationNumber != null && pr.operationNumber !== '') {
            return String(pr.operationNumber);
        }
        if (pr.referenceNumber != null && pr.referenceNumber !== '') {
            return String(pr.referenceNumber);
        }
        if (Array.isArray(pr.metadata)) {
            for (var i = 0; i < pr.metadata.length; i++) {
                var m = pr.metadata[i];
                if (m && m.value != null && m.value !== '' &&
                    (m.name === 'referenceNumber' || m.name === 'operationNumber')) {
                    return String(m.value);
                }
            }
        }
        if (result.message) {
            return String(result.message);
        }
        return '-';
    }
}
const DEFAULT_CONFIG = {
    selectors: {
        container: '[epago-identifier=payment-response-container]',
        responseWrapper: '[epago-identifier=response-wrapper]',
        titleValue: '[epago-identifier=title-value]',
        checkMarckValue: '[epago-identifier=checkmark__check]',
        orderNumberLabel: '[epago-identifier=order-number-label]',
        orderNumberValue: '[epago-identifier=order-number-value]',
        paymentMethodLabel: '[epago-identifier=payment-method-label]',
        paymentMethodValue: '[epago-identifier=payment-method-value]',
        paymentAmountLabel: '[epago-identifier=payment-amount-label]',
        paymentAmountValue: '[epago-identifier=payment-amount-value]',
        paymentDateLabel: '[epago-identifier=payment-date-label]',
        paymentDateValue: '[epago-identifier=payment-date-value]',
        paymentResultLabel: '[epago-identifier=payment-result-label]',
        paymentResultValue: '[epago-identifier=payment-result-value]',
        actionButton: '[epago-identifier=action-button]',
    }
}
