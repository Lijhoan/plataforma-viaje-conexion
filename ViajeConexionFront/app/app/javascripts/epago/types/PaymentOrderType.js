import ErrorHelper from "../helpers/ErrorHelper";
import PaymentCountryType from "./PaymentCountryType";
import PaymentCurrencyType from "./PaymentCurrencyType";
import PaymentProductType from "./PaymentProductType";
import PaymentPersonType from "./PaymentPersonType";
import PaymentTaxType from "./PaymentTaxType";
import PaymentMetadataType from "./PaymentMetadataType";

export default class PaymentOrderType {

    constructor(config) {
        this.initBasicFieldsValues(config);
    }

    initBasicFieldsValues(config) {
        if (config.uniqueIdentifier) {
            this.uniqueIdentifier = config.uniqueIdentifier;
        }
        if (config.number) {
            this.number = config.number;
        } else {
            throw ErrorHelper.getErrorMessage('ERROR.ORDER.NUMBER-REQUIRED');
        }
        if (config.amount) {
            this.amount = config.amount;
        } else {
            throw ErrorHelper.getErrorMessage('ERROR.ORDER.AMOUNT-REQUIRED');
        }
        if (config.discounts != null) {
            this.discounts = config.discounts;
        }
        if (config.taxes != null) {
            this.taxes = config.taxes;
        }
        if (config.fee != null) {
            this.fee = config.fee;
        }
        if (config.shippingAmount != null) {
            this.shippingAmount = config.shippingAmount;
        }
        if (config.dispatch != null) {
            this.dispatch = config.dispatch;
        }
        if (config.paymentCode) {
            this.paymentCode = config.paymentCode;
        }
        if (config.country) {
            this.country = new PaymentCountryType(config.country);
        } else {
            throw ErrorHelper.getErrorMessage('ERROR.ORDER.COUNTRY-REQUIRED');
        }
        if (config.currency) {
            this.currency = new PaymentCurrencyType(config.currency);
        } else {
            throw ErrorHelper.getErrorMessage('ERROR.ORDER.CURRENCY-REQUIRED');
        }
        if (config.products) {
            if (!Array.isArray(config.products)) {
                throw ErrorHelper.getErrorMessage('ERROR.ORDER.PRODUCTS-MUST-ARRAY');
            }
            if (config.products.length > 0) {
                this.products = [];
                for (var i = 0; i < config.products.length; i++) {
                    var productItem = config.products[i];
                    var product = new PaymentProductType(productItem);
                    this.products.push(product);
                }
            } else {
                throw ErrorHelper.getErrorMessage('ERROR.ORDER.PRODUCTS-NOT-EMPTY');
            }
        } else {
            throw ErrorHelper.getErrorMessage('ERROR.ORDER.PRODUCTS-REQUIRED');
        }
        if (config.customer) {
            this.customer = new PaymentPersonType(config.customer);
        } else {
            throw ErrorHelper.getErrorMessage('ERROR.ORDER.CUSTOMER-REQUIRED');
        }
        if (config.billing) {
            this.billing = new PaymentPersonType(config.billing);
        }
        if (config.shipping) {
            this.shipping = new PaymentPersonType(config.shipping);
        }
        if (config.metadata) {
            if (!Array.isArray(config.metadata)) {
                throw ErrorHelper.getErrorMessage('ERROR.ORDER.METADATA-MUST-ARRAY');
            }
            if (config.metadata.length > 0) {
                this.metadata = [];
                for (var i = 0; i < config.metadata.length; i++) {
                    var metadataItem = config.metadata[i];
                    var metadataType = new PaymentMetadataType(metadataItem);
                    this.metadata.push(metadataType);
                }
            }
        }
        if (config.integrationMode !== undefined) {
            this.integrationMode = config.integrationMode;
        }
        if (config.mode !== undefined) {
            this.mode = config.mode;
        }
        if (config.alternative !== undefined) {
            this.alternative = config.alternative;
        }
    }

    setOrderIdentifier(orderIdentifier) {
        this.uniqueIdentifier = orderIdentifier;
    }
}