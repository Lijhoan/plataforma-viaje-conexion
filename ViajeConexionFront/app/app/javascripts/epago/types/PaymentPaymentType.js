import PaymentTokenType from "./PaymentTokenType";
import PaymentCardType from "./PaymentCardType";
import PaymentPersonType from "./PaymentPersonType";
import PaymentInstallmentType from "./PaymentInstallmentType";

export default class PaymentPaymentType{
    constructor(config){
        this.initBasicFieldsValues(config);
    }
    initBasicFieldsValues(config){
        if(config.token){
            this.token=new PaymentTokenType(config.token);
        }
        if(config.registerFrequent){
            this.registerFrequent=new PaymentTokenType(config.registerFrequent);
        }
        if(config.card){
            this.card=new PaymentCardType(config.card);
        }
        if(config.cardholder){
            this.cardholder=new PaymentPersonType(config.cardholder,'optional');
        }
        if(config.installment){
            this.installment=new PaymentInstallmentType(config.installment);
        }
        if(config.paymentMethod){
            this.paymentMethod=config.paymentMethod;
        }
    }
    setRegisterFrequent(registerFrequent){
        if(this.card){
            this.card.registerFrequent=registerFrequent;
        }
    }
    // setSaveCard(saveCard){
    //     if(this.card){
    //         this.card.saveCard=saveCard;
    //     }
    // }
    setProcessor(code, data){
        this.requestedProcessor = {
            code: code,
            data: data
        }
    }
}