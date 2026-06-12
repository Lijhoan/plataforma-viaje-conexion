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
                console.error('❌ Error mezclando configuración en ResponseDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DISPLAYER_V2_CONFIG_MIX_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                if(this.config.paymentForm){
                    this.paymentForm = config.paymentForm;
                    this.localeService=this.paymentForm.localeService;
                }else{
                    throw Error('ResponseDisplayerView paymentForm is required in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando paymentForm en ResponseDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DISPLAYER_V2_PAYMENT_FORM_ASSIGN_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                this.containerEl = DOMHelper.querySingleElement(
                    this.paymentForm.formElement,
                    this.config.selectors.container
                );
                this.globalWrapperEl = this.paymentForm.wrapper;
            } catch (error) {
                console.error('❌ Error consultando elementos en ResponseDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DISPLAYER_V2_ELEMENTS_QUERY_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

            try {
                this.elements = {};
                this.initializer();
            } catch (error) {
                console.error('❌ Error inicializando ResponseDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DISPLAYER_V2_INIT_FAILED', config.transactionId, 'method: constructor');
                throw error;
            }

        } catch (error) {
            console.error('❌ Error en constructor de ResponseDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_DISPLAYER_V2_CONSTRUCTOR_FAILED', config.transactionId, 'method: constructor', {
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
                console.error('❌ Error ejecutando acción en ResponseDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_ACTION_EXECUTION_FAILED', me.transactionId, 'method: onAction', {
                    responseType: me.responseType,
                    paymentMethod: me.paymentMethod,
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en onAction de ResponseDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_ACTION_FAILED', this.transactionId, 'method: onAction', {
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
        this.bindElement('subtitleValue');
        // this.bindElement('checkMarckValue');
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
        this.bindElement('paymentStoreLabel');
        this.bindElement('paymentStoreValue');
        this.bindElement('actionButton');
        this.paymentMethod = 'CARDS';
    }
    bindElement(elementIdentifier){
        var element = DOMHelper.querySingleElement(
            this.containerEl,
            this.config.selectors[elementIdentifier]
        );
        if(element){
            this.elements[elementIdentifier]=element;
        }
    }
    clear(me) {
        try {
            TrackerHelper.trackEventVariable('SUCCESS', 'RESPONSE_V2_CLEAR_STARTED', me.transactionId, 'method: clear', {
                hasElements: !!me.elements,
                elementsCount: me.elements ? Object.keys(me.elements).length : 0
            });

            try {
                DOMHelper.clearElement(me.elements.titleValue);
                DOMHelper.clearElement(me.elements.subtitleValue);
                // this.actionButton = null;
                DOMHelper.removeAttribute(me.globalWrapperEl,'class');
                DOMHelper.removeAttribute(me.elements.responseWrapper,'class');
                // Limpiar contenedor del motivo de denegación si existe
                var denialReasonContainer = DOMHelper.querySingleElement(me.containerEl, '[epago-identifier=denial-reason-container]');
                if (denialReasonContainer && denialReasonContainer.parentElement) {
                    denialReasonContainer.parentElement.removeChild(denialReasonContainer);
                }
                // Remover clase de título rojo si existe
                DOMHelper.removeClass(me.elements.titleValue, 'warning-title-red');
            } catch (error) {
                console.error('❌ Error limpiando elementos wrapper en ResponseDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_CLEAR_WRAPPER_FAILED', me.transactionId, {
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
                DOMHelper.clearElement(me.elements.paymentStoreLabel);
                DOMHelper.clearElement(me.elements.paymentStoreValue);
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
                console.error('❌ Error limpiando elementos de contenido en ResponseDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_CLEAR_CONTENT_FAILED', me.transactionId, {
                    error: error.message || error
                });
                throw error;
            }

        } catch (error) {
            console.error('❌ Error en clear de ResponseDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_CLEAR_FAILED', me.transactionId, {
                error: error.message || error
            });
            throw error;
        }
    }
    setPaymentMethod(paymentMethod) {
        this.paymentMethod = paymentMethod;
    }
    show(responseType, message, transaction, responseData){
        var invalidOrderState = false;
        try {
            this.responseType = responseType;
            var me=this;

            try {
                this.clear(me);

            } catch (error) {
                console.error('❌ Error limpiando en show de ResponseDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_SHOW_CLEAR_FAILED', me.transactionId, 'method: show', {
                    responseType: responseType,
                    error: error.message || error
                });
                throw error;
            }

            var checkMarckDValue = '';
            var responseMessage = message;
            var responseDetailMessage = '';
            var paymentMethodLabel = '';
            var paymentMethod = '';
            var paymentDateLabel = '';
            var paymentDate = null;
            var paymentResultLabel = '';
            var paymentResult = '';
            var paymentStoreLabel = '';
            var paymentStore = '';
            var actionButtonLabel = '';
            var isValidateMode = transaction.order.mode === 'VALIDATE';

            try {
                switch (responseType) {
            case 'success': 
                try {
                    responseMessage = isValidateMode ? this.localeService.getMessage('FORM.RESPONSE.VALIDATE-MESSAGE') : this.localeService.getMessage('FORM.RESPONSE.SUCCESS-MESSAGE');
                    // responseDetailMessage = this.localeService.getMessage('FORM.RESPONSE.SUCCESS-DETAIL-MESSAGE');
                    // checkMarckDValue = 'M9.33303 3.53914C12.7865 1.23163 16.8466 0 21 0C26.5696 0 31.911 2.21249 35.8493 6.15076C39.7875 10.089 42 15.4305 42 21C42 25.1534 40.7684 29.2135 38.4609 32.667C36.1534 36.1204 32.8736 38.812 29.0364 40.4015C25.1991 41.9909 20.9767 42.4068 16.9031 41.5965C12.8295 40.7862 9.08767 38.7861 6.15077 35.8492C3.21386 32.9123 1.21381 29.1705 0.403519 25.0969C-0.406771 21.0233 0.00909896 16.8009 1.59854 12.9636C3.18798 9.1264 5.8796 5.84665 9.33303 3.53914ZM10.9997 35.9665C13.9598 37.9443 17.4399 39 21 39C25.7739 39 30.3523 37.1036 33.7279 33.7279C37.1036 30.3523 39 25.7739 39 21C39 17.4399 37.9443 13.9598 35.9665 10.9997C33.9886 8.03965 31.1774 5.73255 27.8883 4.37017C24.5992 3.00779 20.98 2.65133 17.4884 3.34587C13.9967 4.0404 10.7894 5.75473 8.27209 8.27208C5.75474 10.7894 4.04041 13.9967 3.34587 17.4884C2.65134 20.98 3.0078 24.5992 4.37018 27.8883C5.73256 31.1774 8.03966 33.9886 10.9997 35.9665ZM10.5 21.6196L18 29.1211L31.5 15.6226L29.3775 13.5001L18 24.8791L12.6195 19.5001L10.5 21.6196Z';
                    switch (this.paymentMethod) {
                        case 'APP':
                            paymentMethodLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-METHOD-APP');
                            paymentMethod = `${responseData.payment.processor}`;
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
                    paymentDate = new Date(responseData.result.processingTimestamp);
                    paymentResultLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-OPERATION-NUMBER');
                    paymentResult = responseData.result.processorResult.operationNumber;
                    paymentStoreLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-STORE');
                    paymentStore = responseData.order.entity.name;
                    actionButtonLabel = this.localeService.getMessage('FORM.RESPONSE.PRINT-BUTTON');

                    TrackerHelper.trackEventVariable('SUCCESS', 'RESPONSE_V2_SUCCESS_CASE_PROCESSED', me.transactionId, 'method: show', {
                        responseType: responseType,
                        paymentMethod: this.paymentMethod,
                        hasPaymentData: !!responseData.payment,
                        hasResult: !!responseData.result,
                        operationNumber: responseData.result ? responseData.result.processorResult.operationNumber : null,
                        isValidateMode: isValidateMode,
                        storeName: responseData.order ? responseData.order.entity.name : null
                    });
                } catch (error) {
                    console.error('❌ Error procesando caso success en ResponseDisplayerView.v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_SUCCESS_CASE_FAILED', me.transactionId, 'method: show', {
                        responseType: responseType,
                        paymentMethod: this.paymentMethod,
                        error: error.message || error
                    });
                    throw error;
                }
                break;
            case 'warning':
                try {
                    responseMessage = isValidateMode ? this.localeService.getMessage('FORM.RESPONSE.VALIDATE-DENIED-MESSAGE') : this.localeService.getMessage('FORM.RESPONSE.PAYMENT-NOT-PROCESSED-MESSAGE');
                    responseDetailMessage = this.localeService.getMessage('FORM.RESPONSE.DENIED-DETAIL-MESSAGE');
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
                    paymentDate =  responseData.result && responseData.result.processingTimestamp ? new Date(responseData.result.processingTimestamp) : new Date();
                    paymentResultLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-DENIED-REASON');
                    paymentResult = responseData.result?.processorResult?.message ? responseData.result?.processorResult?.message : this.localeService.getMessage('FORM.RESPONSE.DENIED-RESULT-MESSAGE');
                    paymentStoreLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-STORE');
                    paymentStore = responseData.order.entity.name;
                    actionButtonLabel = this.localeService.getMessage('FORM.RESPONSE.RETRY-BUTTON');

                    TrackerHelper.trackEventVariable('SUCCESS', 'RESPONSE_V2_WARNING_CASE_PROCESSED', me.transactionId, 'method: show', {
                        responseType: responseType,
                        paymentMethod: this.paymentMethod,
                        hasPaymentData: !!responseData.payment,
                        hasResult: !!responseData.result,
                        deniedReason: responseData.result?.processorResult?.message,
                        isValidateMode: isValidateMode,
                        storeName: responseData.order ? responseData.order.entity.name : null
                    });
                } catch (error) {
                    console.error('❌ Error procesando caso warning en ResponseDisplayerView.v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_WARNING_CASE_FAILED', me.transactionId, 'method: show', {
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
                    paymentMethodLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-METHOD-BANK');
                    paymentMethod = responseData.payment.paymentCode.processorCode;
                    paymentDateLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-EXPIRATION-DATE');
                    paymentDate = new Date(responseData.result.processorResult.paymentCode.expirationDate);
                    paymentResultLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-CODE');
                    paymentResult = responseData.result.processorResult.paymentCode.code;
                    paymentStoreLabel = this.localeService.getMessage('FORM.RESPONSE.PAYMENT-STORE');
                    paymentStore = responseData.order.entity.name;
                    actionButtonLabel = this.localeService.getMessage('FORM.RESPONSE.PRINT-BUTTON');

                    TrackerHelper.trackEventVariable('SUCCESS', 'RESPONSE_V2_PENDING_CASE_PROCESSED', me.transactionId, 'method: show', {
                        responseType: responseType,
                        paymentMethod: this.paymentMethod,
                        hasPaymentData: !!responseData.payment,
                        hasResult: !!responseData.result,
                        paymentCode: responseData.result ? responseData.result.processorResult.paymentCode.code : null,
                        processorCode: responseData.payment ? responseData.payment.paymentCode.processorCode : null,
                        storeName: responseData.order ? responseData.order.entity.name : null
                    });
                } catch (error) {
                    console.error('❌ Error procesando caso pending en ResponseDisplayerView.v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_PENDING_CASE_FAILED', me.transactionId, 'method: show', {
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
                    TrackerHelper.trackEventVariable('SUCCESS', 'RESPONSE_V2_ERROR_CASE_PROCESSED', me.transactionId, 'method: show', {
                        responseType: responseType,
                        paymentMethod: this.paymentMethod
                    });
                } catch (error) {
                    console.error('❌ Error procesando caso error en ResponseDisplayerView.v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_ERROR_CASE_FAILED', me.transactionId, 'method: show', {
                        responseType: responseType,
                        paymentMethod: this.paymentMethod,
                        error: error.message || error
                    });
                    throw error;
                }
                break;
                }
            } catch (error) {
                console.error('❌ Error procesando switch en show de ResponseDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_SWITCH_FAILED', me.transactionId, 'method: show', {
                    responseType: responseType,
                    paymentMethod: this.paymentMethod,
                    error: error.message || error
                });
                throw error;
            }
            try {
                DOMHelper.addClass(me.globalWrapperEl, this.paymentMethod === 'BANKS' ? 'responsebank-mode' : 'response-mode'); // modo de respuesta en main.css
                DOMHelper.addClass(me.elements.responseWrapper,responseType); // icon en main.css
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
                console.log('responseDetailMessage', responseDetailMessage);
                DOMHelper.appendNode(me.elements.subtitleValue, responseDetailMessage);
                // DOMHelper.setAttribute(me.elements.checkMarckValue, 'd', checkMarckDValue);

            } catch (error) {
                console.error('❌ Error configurando wrapper DOM en show de ResponseDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_DOM_WRAPPER_SET_FAILED', me.transactionId, {
                    responseType: responseType,
                    paymentMethod: this.paymentMethod,
                    error: error.message || error
                });
                throw error;
            }

            try {
                if (responseType === 'error') {
                    DOMHelper.appendNode(me.elements.actionButton, this.localeService.getMessage('FORM.RESPONSE.RETRY-BUTTON'));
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
                    if(!isValidateMode){
                    DOMHelper.appendNode(me.elements.orderNumberLabel, this.localeService.getMessage('FORM.RESPONSE.ORDER-NUMBER'));
                    DOMHelper.appendNode(me.elements.orderNumberValue, transaction.order.number);
                    DOMHelper.appendNode(me.elements.paymentAmountLabel, this.localeService.getMessage('FORM.RESPONSE.PAYMENT-AMOUNT'));
                    var amountOnlyText = transaction.order.amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                    var amountText = transaction.order.currency.symbol ? `${transaction.order.currency.symbol} ${amountOnlyText}`: `${amountOnlyText} (${transaction.order.currency.code})`;
                    DOMHelper.appendNode(me.elements.paymentAmountValue,amountText); // setea el mensaje de respuesta
                    }

                    
                    DOMHelper.appendNode(me.elements.paymentMethodLabel, paymentMethodLabel);
                    DOMHelper.appendNode(me.elements.paymentMethodValue, paymentMethod); 

                    DOMHelper.appendNode(me.elements.paymentDateLabel, paymentDateLabel);
                    var paymentDateStr = ("0" + (paymentDate.getDate())).slice(-2) + "/" + ("0" + (paymentDate.getMonth() + 1)).slice(-2) + "/" + paymentDate.getFullYear() + " " + ("0" + (paymentDate.getHours())).slice(-2) + ":" + ("0" + (paymentDate.getMinutes())).slice(-2);
                    DOMHelper.appendNode(me.elements.paymentDateValue, paymentDateStr); // setea el mensaje de respuesta

                    // (success) mostrar paymentResult al final
                    if (responseType !== 'warning') {
                        DOMHelper.appendNode(me.elements.paymentResultLabel, paymentResultLabel);
                        DOMHelper.appendNode(me.elements.paymentResultValue, paymentResult);
                    }

                    DOMHelper.appendNode(me.elements.paymentStoreLabel, paymentStoreLabel);
                    DOMHelper.appendNode(me.elements.paymentStoreValue, paymentStore);

                    DOMHelper.appendNode(me.elements.actionButton, actionButtonLabel);

                    TrackerHelper.trackEventVariable('SUCCESS', 'RESPONSE_V2_CONTENT_ELEMENTS_SET', me.transactionId, {
                        responseType: responseType,
                        isValidateMode: isValidateMode,
                        hasOrderNumber: !isValidateMode,
                        hasPaymentAmount: !isValidateMode,
                        hasPaymentResult: responseType === 'warning',
                        hasPaymentMethod: !!paymentMethod,
                        hasPaymentDate: !!paymentDate,
                        hasPaymentStore: !!paymentStore,
                        hasActionButton: !!actionButtonLabel
                    });
                }
            } catch (error) {
                console.error('❌ Error configurando elementos de contenido en show de ResponseDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_CONTENT_ELEMENTS_SET_FAILED', me.transactionId, {
                    responseType: responseType,
                    isValidateMode: isValidateMode,
                    error: error.message || error
                });
                throw error;
            }

            try {
                me.initActionButton();
            } catch (error) {
                console.error('❌ Error inicializando botón de acción en show de ResponseDisplayerView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_ACTION_BUTTON_INIT_FAILED', me.transactionId, 'method: show', {
                    responseType: responseType,
                    error: error.message || error
                });
                throw error;
            }

        } catch (error) {
            console.error('❌ Error en show de ResponseDisplayerView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'RESPONSE_V2_SHOW_FAILED', this.transactionId, 'method: show', {
                error: error.message || error,
                responseType: this.responseType,
                paymentMethod: this.paymentMethod
            });
            throw error;
        }
    }
}
const DEFAULT_CONFIG={
    selectors:{
        container : '[epago-identifier=payment-response-container]',
        responseWrapper: '[epago-identifier=response-wrapper]',
        titleValue: '[epago-identifier=title-value]',
        subtitleValue: '[epago-identifier=subtitle-value]',
        // checkMarckValue: '[epago-identifier=checkmark__check]',
        orderNumberLabel: '[epago-identifier=order-number-label]',
        orderNumberValue: '[epago-identifier=order-number-value]',
        paymentResultLabel: '[epago-identifier=payment-result-label]',
        paymentResultValue: '[epago-identifier=payment-result-value]',

        paymentStoreLabel: '[epago-identifier=payment-store-label]',
        paymentStoreValue: '[epago-identifier=payment-store-value]',

        paymentDateLabel: '[epago-identifier=payment-date-label]',
        paymentDateValue: '[epago-identifier=payment-date-value]',
        paymentMethodLabel: '[epago-identifier=payment-method-label]',
        paymentMethodValue: '[epago-identifier=payment-method-value]',
        paymentAmountLabel: '[epago-identifier=payment-amount-label]',
        paymentAmountValue: '[epago-identifier=payment-amount-value]',
        actionButton: '[epago-identifier=action-button]',
    }
}
