import PaymentCodeType from "./PaymentCodeType";

export default class PaymentPaymentBankType{
    constructor(config){
        this.initBasicFieldsValues(config);
    }
    initBasicFieldsValues(config){
        if(config.paymentCode){
            this.paymentCode=new PaymentCodeType(config.paymentCode,'optional');
        }
    }
}