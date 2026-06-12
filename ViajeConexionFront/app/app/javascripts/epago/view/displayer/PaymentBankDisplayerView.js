import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import EnvironmentHelper from "../../helpers/EnvironmentHelper";
import CloseButtonView from "../button/CloseButtonView";

export default class PaymentBankDisplayerView {
    constructor(config) {
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        this.listeners = config.listeners;
        this.container = config.paymentForm;
        if (this.config.paymentForm) {
            this.paymentForm = config.paymentForm;
            this.localeService = this.paymentForm.localeService;
        } else {
            throw Error('PaymentBankDisplayerView paymentForm is required in config parameter');
        }
    }
    getEl() {
        return this.divMainPaymentBankEl;
    }
    initCloseButton() {
        var me = this;
        me.closeButton = new CloseButtonView({
            closableView: me,
            listeners: {
                doClose: function () {
                    me.clear();
                    me.onClose();
                }
            }
        })
    }

    onClose() {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            doClosePaymentBank = listeners.doClosePaymentBank ? listeners.doClosePaymentBank : ObjectHelper.emptyFunction;
        doClosePaymentBank(me.responseData);
    }

    createIframe(responseBank) {
        var me = this;
        var processorCode = responseBank.payment.paymentCode.processorCode;
        var webReference = responseBank.result.processorResult.paymentCode.webReference;

        var url = EnvironmentHelper.getEnv()[`gateway${processorCode}`] + encodeURIComponent(webReference);
        var iframeEl = document.createElement('iframe');
        iframeEl.setAttribute('src', url);
        iframeEl.setAttribute('id', 'payment-bank-iframe');
        iframeEl.setAttribute('name', 'payment-bank-iframe');
        iframeEl.setAttribute('epago-identifier', 'payment-bank-iframe');

        DOMHelper.addClass(iframeEl, 'bigizi');
        DOMHelper.addClass(me.divPaymentBankEl, 'bigizi');
        DOMHelper.appendNode(me.divPaymentBankEl, iframeEl);
    }

    clear() {
        var me = this;
        me.container.paymentBankClosed = true;
        if (me.divMainPaymentBankEl) {
            DOMHelper.clearElement(me.divMainPaymentBankEl);
            DOMHelper.addClass(me.divMainPaymentBankEl, 'response-mode');
        }
    }

    show(responseData) {
        this.responseData = responseData;
        var me = this;
        me.container.paymentBankClosed = false;

        this.divMainPaymentBankEl = DOMHelper.querySingleElement(document.body, this.config.selectors.mainContainer);
        if (this.divMainPaymentBankEl) {
            DOMHelper.clearElement(this.divMainPaymentBankEl);
        } else {
            var divMainPaymentBankElData = DOMHelper.createElementFromString('<div epago-identifier="payment-bank-main-container"></div>');
            this.divMainPaymentBankEl = divMainPaymentBankElData[0];
            DOMHelper.appendNode(document.body, me.divMainPaymentBankEl);
        }

        var divPaymentBankElData = DOMHelper.createElementFromString('<div epago-identifier="payment-bank-container"><div epago-identifier="payment-close-modal-button">&times;</div></div>');
        this.divPaymentBankEl = divPaymentBankElData[0];
        DOMHelper.appendNode(me.divMainPaymentBankEl, me.divPaymentBankEl);
        me.initCloseButton();
        me.createIframe(me.responseData);

        me.container.paymentBankClosed = false;
        DOMHelper.addClass(me.divMainPaymentBankEl, 'banks-mode');
        DOMHelper.removeClass(me.divMainPaymentBankEl, 'response-mode');
        DOMHelper.addClass(me.divPaymentBankEl, 'banks-mode');
    }
}
const DEFAULT_CONFIG = {
    selectors: {
        container: '[epago-identifier=payment-bank-container]',
        mainContainer: '[epago-identifier=payment-bank-main-container]',
        paymentBankIframe: '[epago-identifier=payment-bank-iframe]'
    }
}