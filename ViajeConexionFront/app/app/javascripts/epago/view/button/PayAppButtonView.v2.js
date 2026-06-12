import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import EnvironmentHelper from "../../helpers/EnvironmentHelper";
import AjaxHelper from "../../helpers/AjaxHelper";
import TrackerHelper from "../../helpers/TrackerHelper";
import UtilHelper from "../../helpers/UtilHelper";

export default class PayAppButtonView extends ElementBaseBehavior {
    constructor(config) {
        try {
            super();
            
            try {
                this.processorFeatures = config.processorFeatures;
                this.maxWait = config.maxWait;
                this.timerAgora = config.timerAgora || 180000;
                this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
            } catch (error) {
                console.error('❌ Error mezclando configuración en PayAppButtonView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_BUTTON_V2_CONFIG_MIX_FAILED', config.identifierOrder, 'method: constructor PayAppButtonView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                this.identifierOrder = config.identifierOrder;
                if (this.config.paymentForm) {
                    this.paymentForm = this.config.paymentForm;
                } else {
                    throw Error('PayAppButtonView constructor requires a paymentAppForm in config parameter');
                }
            } catch (error) {
                console.error('❌ Error asignando paymentForm en PayAppButtonView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_BUTTON_V2_PAYMENT_FORM_ASSIGN_FAILED', config.identifierOrder, 'method: constructor PayAppButtonView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                this.mode = config.mode;
                this.payDirect = config.payDirect;
            } catch (error) {
                console.error('❌ Error asignando propiedades en PayAppButtonView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_BUTTON_V2_PROPERTIES_ASSIGN_FAILED', config.identifierOrder, 'method: constructor PayAppButtonView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                if (!this.payDirect && this.mode == 'STANDAR') {
                    this.initButton();
                    this.bindEvents(this.button);
                }
            } catch (error) {
                console.error('❌ Error inicializando botón en PayAppButtonView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_BUTTON_V2_INIT_FAILED', config.identifierOrder, 'method: constructor PayAppButtonView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_BUTTON_V2_CONSTRUCTOR_COMPLETED', config.identifierOrder, 'method: constructor PayAppButtonView.v2', {
                mode: this.mode,
                payDirect: this.payDirect,
                identifierOrder: this.identifierOrder,
                maxWait: this.maxWait
            });
        } catch (error) {
            console.error('❌ Error en constructor de PayAppButtonView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_BUTTON_V2_CONSTRUCTOR_FAILED', config.identifierOrder, 'method: constructor PayAppButtonView.v2', {
                error: error.message || error,
                mode: config.mode,
                payDirect: config.payDirect
            });
            throw error;
        }
    }
    onPayDirect() {
        try {
            var me = this,
                paymentForm = me.paymentForm,
                loadingMask = paymentForm.loadingMask,
                loadingMaskFull = paymentForm.loadingMaskFull;

            try {
                var isValid = paymentForm.validate();
            } catch (error) {
                console.error('❌ Error validando formulario en PayAppButtonView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_VALIDATION_FAILED', me.identifierOrder, 'method: onPayDirect PayAppButtonView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            if (isValid) {
                try {
                    loadingMask.show();
                } catch (error) {
                    console.error('❌ Error mostrando loading en PayAppButtonView.v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_LOADING_SHOW_FAILED', me.identifierOrder, 'method: onPayDirect PayAppButtonView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }

                try {
                    var payment = paymentForm.getPaymentType();
                    var transaction = paymentForm.transaction,
                        authenticator = paymentForm.authenticator;
                    
                } catch (error) {
                    console.error('❌ Error preparando datos en PayAppButtonView.v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_DATA_PREP_FAILED', me.identifierOrder, 'method: onPayDirect PayAppButtonView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }

                try {
                    this.sendToPay(payment, transaction, authenticator, me, loadingMask, loadingMaskFull);
                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_SEND_TO_PAY_CALLED', me.identifierOrder, 'method: onPayDirect PayAppButtonView.v2');
                } catch (error) {
                    console.error('❌ Error llamando sendToPay en PayAppButtonView.v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_SEND_TO_PAY_FAILED', me.identifierOrder, 'method: onPayDirect PayAppButtonView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }
            } else {
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_VALIDATION_FAILED', me.identifierOrder, 'method: onPayDirect PayAppButtonView.v2', {
                    isValid: isValid,
                    mode: me.mode,
                    payDirect: me.payDirect
                });
            }
        } catch (error) {
            console.error('❌ Error en onPayDirect de PayAppButtonView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_ONPAYDIRECT_FAILED', me.identifierOrder, 'method: onPayDirect PayAppButtonView.v2', {
                error: error.message || error,
                mode: me.mode,
                payDirect: me.payDirect
            });
            throw error;
        }
    }
    initButton() {
        var me = this,
            element = DOMHelper.querySingleElement(
                this.paymentForm.getEl(),
                this.config.selectors.button
            );
        if (element) {
            this.button = element;
            this.button.setAttribute('id', 'boton-confirmar' + (this.identifierOrder ? '-' + this.identifierOrder : ''));
        } else {
            throw Error('PayAppButtonView button is not present');
        }
    }
    enableButton(enable) {
        var button = this.button;
        if (!button) {
            button = DOMHelper.querySingleElement(
                this.paymentForm.getEl(),
                this.config.selectors.button
            );
        }
        if (button) {
            DOMHelper.removeClass(button, 'disable')
            if (!enable) {
                DOMHelper.addClass(button, 'disable')
            }
        }
    }
    onClick(element) {
        try {
            super.onClick(element);

            var me = this,
                paymentForm = me.paymentForm,
                loadingMask = paymentForm.loadingMask,
                loadingMaskFull = paymentForm.loadingMaskFull;

            try {
                var isValid = paymentForm.validate();
                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_CLICK_VALIDATION_COMPLETED', me.identifierOrder, 'method: onClick PayAppButtonView.v2', {
                    isValid: isValid,
                    mode: me.mode,
                    payDirect: me.payDirect
                });
            } catch (error) {
                console.error('❌ Error validando formulario en onClick PayAppButtonView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_CLICK_VALIDATION_FAILED', me.identifierOrder, 'method: onClick PayAppButtonView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            if (isValid) {
                try {
                    if (this.paymentForm.config.listeners.afterClickOnPay && typeof this.paymentForm.config.listeners.afterClickOnPay === 'function') {
                        this.paymentForm.config.listeners.afterClickOnPay();
                        TrackerHelper.trackEventVariable('SUCCESS', 'AFTER_CLICK_ON_PAY_CALLED_V2', me.identifierOrder, 'method: onClick PayAppButtonView.v2');
                    }
                } catch (error) {
                    console.error('❌ Error en afterClickOnPay v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'AFTER_CLICK_ON_PAY_FAILED_V2', me.identifierOrder, 'method: onClick PayAppButtonView.v2');
                    throw error;
                }
                
                try {
                    loadingMask.show4App();
                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_CLICK_LOADING_SHOWN', me.identifierOrder, 'method: onClick PayAppButtonView.v2');
                } catch (error) {
                    console.error('❌ Error mostrando loading en onClick PayAppButtonView.v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_CLICK_LOADING_SHOW_FAILED', me.identifierOrder, 'method: onClick PayAppButtonView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }

                //Una vez valido los datos para pagar procedemos a deshabilitar el boton,
                //para que no pueda ejecutarse más de una vez la peticion
                try {
                    this.enableButton(false);
                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_CLICK_BUTTON_DISABLED', me.identifierOrder, 'method: onClick PayAppButtonView.v2');
                } catch (error) {
                    console.error('❌ Error deshabilitando botón en onClick PayAppButtonView.v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_CLICK_BUTTON_DISABLE_FAILED', me.identifierOrder, 'method: onClick PayAppButtonView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }

                try {
                    var payment = paymentForm.getPaymentType(),
                        transaction = paymentForm.transaction,
                        authenticator = paymentForm.authenticator;
                    
                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_CLICK_DATA_PREPARED', me.identifierOrder, 'method: onClick PayAppButtonView.v2', {
                        hasPayment: !!payment,
                        hasTransaction: !!transaction,
                        hasAuthenticator: !!authenticator,
                        paymentType: payment ? payment.type : null
                    });
                } catch (error) {
                    console.error('❌ Error preparando datos en onClick PayAppButtonView.v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_CLICK_DATA_PREP_FAILED', me.identifierOrder, 'method: onClick PayAppButtonView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }

                try {
                    this.sendToPay(payment, transaction, authenticator, me, loadingMask, loadingMaskFull);
                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_CLICK_SEND_TO_PAY_CALLED', me.identifierOrder, 'method: onClick PayAppButtonView.v2');
                } catch (error) {
                    console.error('❌ Error llamando sendToPay en onClick PayAppButtonView.v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_CLICK_SEND_TO_PAY_FAILED', me.identifierOrder, 'method: onClick PayAppButtonView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }
            } else {
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_CLICK_VALIDATION_FAILED', me.identifierOrder, 'method: onClick PayAppButtonView.v2', {
                    isValid: isValid,
                    mode: me.mode,
                    payDirect: me.payDirect
                });
            }
        } catch (error) {
            console.error('❌ Error en onClick de PayAppButtonView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_ONCLICK_FAILED', me.identifierOrder, 'method: onClick PayAppButtonView.v2', {
                error: error.message || error,
                mode: me.mode,
                payDirect: me.payDirect
            });
            throw error;
        }
    }
    triggerPay() {
        try {
            this.onClick();
        } catch (error) {
            console.error('❌ Error en triggerPay PayAppButtonView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'TRIGGER_PAY_APP_BUTTON_FAILED', this.identifierOrder, 'method: triggerPay PayAppButtonView.v2', { error: error.message || error });
            throw error;
        }
    }
    sendToPay(payment, transaction, authenticator, me, loadingMask, loadingMaskFull) {
        try {
            try {
                me.addBrowserSettings(payment);
                transaction.setPayment(payment);
                UtilHelper.addModeToTransaction(transaction, me.mode);
                var transactionString = JSON.stringify(transaction);
            } catch (error) {
                console.error('❌ Error preparando transacción en PayAppButtonView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_TRANSACTION_PREP_FAILED', me.identifierOrder, 'method: sendToPay PayAppButtonView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                var headers = null;
                if (transaction && transaction.order.uniqueIdentifier && transaction.order.uniqueIdentifier != '') {
                    headers = {
                        identifier: authenticator.identifier,
                        signedElement: authenticator.signedElement,
                        signature: authenticator.signature
                    };
                    if (authenticator.onBehalf) {
                        headers.onBehalf = authenticator.onBehalf;
                    }  
                } else {
                    headers = { identifier: authenticator.identifier, };
                }

                var url = EnvironmentHelper.getEnv().paymentEndpoint + 'orders/authorize';
            } catch (error) {
                console.error('❌ Error preparando headers en PayAppButtonView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_AUTHORIZE_REQUEST_PREP_FAILED', me.identifierOrder, 'method: sendToPay PayAppButtonView.v2', {
                    error: error.message || error
                });
                throw error;
            }

            try {
                AjaxHelper.request({
                    url: url,
                    method: 'POST',
                    headers: headers,
                    contentType: 'application/json',
                    body: transactionString,
                    callback: function (response, status) {
                        try {
                            try {
                                loadingMask.hide();
                            } catch (error) {
                                console.error('❌ Error ocultando loading en PayAppButtonView.v2:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_AUTHORIZE_LOADING_HIDE_FAILED', me.identifierOrder, 'method: sendToPay PayAppButtonView.v2', {
                                    error: error.message || error
                                });
                                throw error;
                            }

                            if (status == 200) {
                                if (response.success && response.data.processor && response.data.processor.payment && response.data.processor.payment.authentication && response.data.processor.payment.authentication.authenticate) {
                                    if (response.data.processor.payment.authentication.type === 'THIRD') {
                                        try {
                                            loadingMaskFull.showDark();
                                            var authenticationData = {
                                                phone: transaction.payment.cardholder.phone,
                                                transactionId: response.data.processor.payment.uniqueIdentifier
                                            };
                                            me.onAuthentication(authenticationData);
                                            TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_AUTHENTICATION_DATA', me.identifierOrder, 'method: sendToPay PayAppButtonView.v2', {
                                                authenticationData: JSON.stringify(authenticationData),
                                                authenticationType: 'THIRD'
                                            });
                                            me.checkResponseArrive(me, authenticator, response.data.processor.payment.uniqueIdentifier, 3000, Date.now(), me.timerAgora);
                                        } catch (error) {
                                            console.error('❌ Error procesando autenticación THIRD en PayAppButtonView.v2:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_AUTHENTICATION_THIRD_FAILED', me.identifierOrder, 'method: sendToPay PayAppButtonView.v2', {
                                                error: error.message || error
                                            });
                                            throw error;
                                        }
                                    }
                                } else {
                                    try {
                                        me.onResponse(response, 'APP');
                                        TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_RESPONSE_RECEIVED_NO_AUTH', me.identifierOrder, 'method: sendToPay PayAppButtonView.v2', {
                                            response: JSON.stringify(response),
                                            hasAuthentication: false
                                        });
                                    } catch (error) {
                                        console.error('❌ Error procesando response sin auth en PayAppButtonView.v2:', error);
                                        TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_RESPONSE_NO_AUTH_FAILED', me.identifierOrder, 'method: sendToPay PayAppButtonView.v2', {
                                            error: error.message || error
                                        });
                                        throw error;
                                    }
                                }
                            }
                            else {
                                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_AUTHORIZE_SERVICE_ERROR', me.identifierOrder, 'method: sendToPay PayAppButtonView.v2', { 
                                    response: response, 
                                    status: status,
                                    error: 'Invalid status code',
                                    mode: me.mode,
                                    payDirect: me.payDirect
                                });

                                try {
                                    let code = 'ERROR.PAYMENT.AUTHORIZE-SERVICE';
                                    let text = 'ERROR.PAYMENT.AUTHORIZE-SERVICE';
                                    if (response?.data?.code == 'INVALID_ORDER_STATE') {
                                        code = 'ERROR.PAYMENT.INVALID-ORDER-STATE';
                                        text = 'ERROR.PAYMENT.INVALID-ORDER-STATE';
                                    }
                                    me.onErrorResponse(me, code, text);
                                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_AUTHORIZE_ERROR_SHOWN', me.identifierOrder, 'method: sendToPay PayAppButtonView.v2', {
                                        code: code,
                                        text: text,
                                    });
                                } catch (error) {
                                    console.error('❌ Error mostrando error en PayAppButtonView.v2:', error);
                                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_AUTHORIZE_ERROR_SHOW_FAILED', me.identifierOrder, 'method: sendToPay PayAppButtonView.v2', {
                                        error: error.message || error
                                    });
                                    throw error;
                                }
                            }
                        } catch (error) {
                            console.error('❌ Error en callback de authorize en PayAppButtonView.v2:', error);
                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_AUTHORIZE_CALLBACK_ERROR', me.identifierOrder, 'method: sendToPay PayAppButtonView.v2', { 
                                response: response, 
                                status: status,
                                error: error.message || error,
                                mode: me.mode,
                                payDirect: me.payDirect
                            });
                            throw error;
                        }
                    }
                });
                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_AUTHORIZE_REQUEST_SENT', me.identifierOrder, 'method: sendToPay PayAppButtonView.v2');
            } catch (error) {
                console.error('❌ Error enviando request de authorize en PayAppButtonView.v2:', error);
                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_AUTHORIZE_REQUEST_FAILED', me.identifierOrder, 'method: sendToPay PayAppButtonView.v2', {
                    error: error.message || error
                });
                throw error;
            }
        } catch (error) {
            console.error('❌ Error en sendToPay de PayAppButtonView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_SEND_TO_PAY_FAILED', me.identifierOrder, 'method: sendToPay PayAppButtonView.v2', {
                error: error.message || error,
                mode: me.mode,
                payDirect: me.payDirect
            });
            throw error;
        }
    }
    checkResponseArrive(me, authenticator, paymentIdentifier, checkInterval, startTime, maxWait) {
        try {
            var url = EnvironmentHelper.getEnv().getOrdersEndpoint + paymentIdentifier;
            var headers = {
                identifier: authenticator.identifier,
            };
            var me = this,
                paymentForm = me.paymentForm,
                modalLayer = paymentForm.modalLayer,
                loadingMaskFull = paymentForm.loadingMaskFull,
                authenticationClosed = paymentForm.authenticationClosed;

            setTimeout(function () {
                try {
                    AjaxHelper.request({
                        url: url,
                        method: 'GET',
                        headers: headers,
                        contentType: 'application/json',
                        callback: function (response, status) {
                            try {

                                var allreadyResponded = false;
                                switch (status) {
                                    case -500:
                                        if (maxWait > 0 && (Date.now() - startTime) > maxWait) {
                                            try {
                                                if (modalLayer.visible || loadingMaskFull.visible) {
                                                    me.clearAuthentication();
                                                    if (modalLayer.visible) {
                                                        modalLayer.hide();
                                                    }
                                                    if (loadingMaskFull.visible) {
                                                        loadingMaskFull.hide();
                                                    }
                                                }
                                                const code = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                const text = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                me.onErrorResponse(me, code, text);
                                                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_CHECK_RESPONSE_MAXWAIT_ERROR_SHOWN', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2');
                                            } catch (error) {
                                                console.error('❌ Error mostrando error de maxwait en PayAppButtonView.v2:', error);
                                                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_CHECK_RESPONSE_MAXWAIT_ERROR_SHOW_FAILED', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2', {
                                                    error: error.message || error
                                                });
                                                throw error;
                                            }
                                        } 
                                        else {
                                            if (!allreadyResponded && !authenticationClosed) {
                                                me.checkResponseArrive(me, authenticator, paymentIdentifier, checkInterval, startTime, maxWait);
                                            }
                                        }
                                        break
                                    case 200:
                                        if (response.success) {
                                            if (response.data.status) {
                                                if (response.data.status == 'P') {
                                                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_PAYMENT_RESULT_RECEIVED_P', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2', {
                                                        paymentResult: JSON.stringify(response.data.paymentResult),
                                                        paymentIdentifier: paymentIdentifier
                                                    });

                                                    try {
                                                        if (modalLayer.visible || loadingMaskFull.visible) {
                                                            me.clearAuthentication();
                                                            if (modalLayer.visible) {
                                                                modalLayer.hide();
                                                            }
                                                            if (loadingMaskFull.visible) {
                                                                loadingMaskFull.hide();
                                                            }
                                                            me.onResponse(response.data.paymentResult, 'APP');
                                                            allreadyResponded = true;
                                                            TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_PAYMENT_RESULT_PROCESSED', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2');
                                                        }
                                                    } catch (error) {
                                                        console.error('❌ Error procesando payment result P en PayAppButtonView.v2:', error);
                                                        TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_PAYMENT_RESULT_P_PROCESSING_FAILED', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2', {
                                                            error: error.message || error
                                                        });
                                                        throw error;
                                                    }
                                                }
                                                if (response.data.status == 'C') {
                                                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_AUTHENTICATION_REQUIRED', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2', {
                                                        paymentResult: JSON.stringify(response.data.paymentResult),
                                                        paymentIdentifier: paymentIdentifier
                                                    });

                                                    try {
                                                        if (loadingMaskFull.visible) {
                                                            modalLayer.show();
                                                            loadingMaskFull.hide();
                                                            me.showAuthentication();
                                                            TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_AUTHENTICATION_SHOWN', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2');
                                                        }
                                                    } catch (error) {
                                                        console.error('❌ Error mostrando autenticación en PayAppButtonView.v2:', error);
                                                        TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_AUTHENTICATION_SHOW_FAILED', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2', {
                                                            error: error.message || error
                                                        });
                                                        throw error;
                                                    }
                                                }
                                            }
                                        }

                                        if (maxWait > 0 && (Date.now() - startTime) > maxWait) {
                                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_CHECK_RESPONSE_MAXWAIT_AFTER_200', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2', {
                                                maxWait: maxWait,
                                                elapsedTime: Date.now() - startTime,
                                                paymentIdentifier: paymentIdentifier
                                            });

                                            try {
                                                if (modalLayer.visible || loadingMaskFull.visible) {
                                                    me.clearAuthentication();
                                                    if (modalLayer.visible) {
                                                        modalLayer.hide();
                                                    }
                                                    if (loadingMaskFull.visible) {
                                                        loadingMaskFull.hide();
                                                    }
                                                }
                                                const code = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                const text = 'ERROR.PAYMENT.CHECK-RESPONSE-MAXWAIT';
                                                me.onErrorResponse(me, code, text);
                                                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_CHECK_RESPONSE_MAXWAIT_AFTER_200_ERROR_SHOWN', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2');
                                            } catch (error) {
                                                console.error('❌ Error mostrando error de maxwait después de 200 en PayAppButtonView.v2:', error);
                                                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_CHECK_RESPONSE_MAXWAIT_AFTER_200_ERROR_SHOW_FAILED', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2', {
                                                    error: error.message || error
                                                });
                                                throw error;
                                            }
                                        }
                                        else {
                                            if (!allreadyResponded && !authenticationClosed) {
                                                me.checkResponseArrive(me, authenticator, paymentIdentifier, checkInterval, startTime, maxWait);
                                                TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_CHECK_RESPONSE_RETRY_AFTER_200', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2');
                                            }
                                        }
                                        break;
                                    default:
                                        TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_CHECK_RESPONSE_SERVICE_ERROR', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2', { 
                                            response: response, 
                                            status: status,
                                            error: 'Invalid status code',
                                            paymentIdentifier: paymentIdentifier
                                        });

                                        try {
                                            if (modalLayer.visible || loadingMaskFull.visible) {
                                                if (modalLayer.visible) {
                                                    modalLayer.hide();
                                                }
                                                if (loadingMaskFull.visible) {
                                                    loadingMaskFull.hide();
                                                }
                                            }
                                            const code = 'ERROR.PAYMENT.CHECK-RESPONSE-SERVICE';
                                            const text = 'ERROR.PAYMENT.CHECK-RESPONSE-SERVICE';
                                            me.onErrorResponse(me, code, text);
                                            TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_CHECK_RESPONSE_SERVICE_ERROR_SHOWN', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2');
                                        } catch (error) {
                                            console.error('❌ Error mostrando error de servicio en PayAppButtonView.v2:', error);
                                            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_CHECK_RESPONSE_SERVICE_ERROR_SHOW_FAILED', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2', {
                                                error: error.message || error
                                            });
                                            throw error;
                                        }
                                }
                            } catch (error) {
                                console.error('❌ Error en callback de checkResponseArrive en PayAppButtonView.v2:', error);
                                TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_CHECK_RESPONSE_CALLBACK_ERROR', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2', { 
                                    response: response, 
                                    status: status,
                                    error: error.message || error,
                                    paymentIdentifier: paymentIdentifier
                                });
                                throw error;
                            }
                        }
                    });
                    TrackerHelper.trackEventVariable('SUCCESS', 'PAY_APP_V2_CHECK_RESPONSE_REQUEST_SENT', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2');
                } catch (error) {
                    console.error('❌ Error enviando request de checkResponseArrive en PayAppButtonView.v2:', error);
                    TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_CHECK_RESPONSE_REQUEST_FAILED', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2', {
                        error: error.message || error
                    });
                    throw error;
                }
            }, checkInterval);

        } catch (error) {
            console.error('❌ Error en checkResponseArrive de PayAppButtonView.v2:', error);
            TrackerHelper.trackEventVariable('ERROR', 'PAY_APP_V2_CHECK_RESPONSE_ARRIVE_FAILED', me.identifierOrder, 'method: checkResponseArrive PayAppButtonView.v2', {
                error: error.message || error,
                paymentIdentifier: paymentIdentifier
            });
            throw error;
        }
    }
    async onErrorResponse(me, code, text) {
        console.log(code);
        const response = {
            success: false,
            message: {
                code: code,
                text: text
            },
            data: {
                processor: {}
            }
        }
        me.onResponse(response, 'APP');
    }
    onResponse(responseData, paymentMethod) {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            response = listeners.response ? listeners.response : ObjectHelper.emptyFunction;
        response(responseData, paymentMethod);
    }
    onAuthentication(authenticationData) {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            authenticate = listeners.authenticate ? listeners.authenticate : ObjectHelper.emptyFunction;
        authenticate(authenticationData);
    }
    showAuthentication() {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            showChallenge = listeners.showChallenge ? listeners.showChallenge : ObjectHelper.emptyFunction;
        showChallenge();
    }
    clearAuthentication() {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            clearChallenge = listeners.clearChallenge ? listeners.clearChallenge : ObjectHelper.emptyFunction;
        clearChallenge();
    }
    addBrowserSettings(payment) {
        const javaEnabled = navigator.javaEnabled();
        const language = navigator.language;
        const colorDepth = screen.colorDepth;
        const screenHeight = screen.height;
        const screenWidth = screen.width;
        const timeZoneOffset = new Date().getTimezoneOffset();
        if (!payment.clientRequest) {
            payment.clientRequest = {
                browserParameters: {}
            };
        } else {
            if (!payment.clientRequest.browserParameters) {
                payment.clientRequest.browserParameters = {};
            }
        }
        payment.clientRequest.browserParameters['deviceType'] = 'BROWSER';
        payment.clientRequest.browserParameters['javaEnabled'] = javaEnabled;
        payment.clientRequest.browserParameters['language'] = language;
        payment.clientRequest.browserParameters['colorDepth'] = colorDepth;
        payment.clientRequest.browserParameters['screenHeight'] = screenHeight;
        payment.clientRequest.browserParameters['screenWidth'] = screenWidth;
        payment.clientRequest.browserParameters['timeZoneOffset'] = timeZoneOffset;
    }
    setPayButtonText(payButtonText) {
        DOMHelper.appendNode(this.button, `${payButtonText}`);
    }
    setProcessorPartner(processorPartner) {
        if (processorPartner) {
            this.logoPartnerEl = DOMHelper.querySingleElement(
                this.paymentForm.formElement,
                this.config.selectors.logoPartner
            );
            DOMHelper.addClass(this.logoPartnerEl, processorPartner.processorIdentifier.processor.code);
        }
    }
    setProcessors(processors) {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            showPaymentMethods = listeners.showPaymentMethods ? listeners.showPaymentMethods : ObjectHelper.emptyFunction;
        showPaymentMethods(processors);
    }
}
const DEFAULT_CONFIG = {
    selectors: {
        logoPartner: '[epago-identifier=logo-partner]',
        button: '[epago-identifier=payment-button]',
    }
}