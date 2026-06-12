import PaymentOrderType from "./PaymentOrderType";
import PaymentPaymentType from "./PaymentPaymentType";
import PaymentSettingsType from "./PaymentSettingsType";
import PaymentFeaturesType from "./PaymentFeaturesType";
import ErrorHelper from "../helpers/ErrorHelper";
import PaymentPaymentBankType from "./PaymentPaymentBankType";

export default class PaymentTransactionType{
    constructor(config){
        if(config){
            this.initBasicFieldsValues(config);
        }else{
            throw ErrorHelper.getErrorMessage('ERROR.CONFIGURATION-REQUIRED');
        }
        
    }
    initBasicFieldsValues(config){
        this.setOrder(config.order);
        this.setFeatures(config.features);
        this.setSettings(config.settings);
    }
    setOrder(order){
        this.order=new PaymentOrderType(order);
    }
    setFeatures(features){
        if(features){
            this.features=new PaymentFeaturesType(features);
        }
    }
    setSettings(settings){
        this.settings=new PaymentSettingsType(settings);
    }
    setPayment(payment){
        if(payment instanceof PaymentPaymentType){
            this.payment=payment;
        }else{
            var _payment=new PaymentPaymentType(payment);
            if(_payment){
                this.payment=_payment;
            }
        }
    }
    setPaymentBank(payment){
        if(payment instanceof PaymentPaymentBankType){
            this.payment=payment;
        }else{
            var _payment=new PaymentPaymentBankType(payment);
            if(_payment){
                this.payment=_payment;
            }
        }
    }
}