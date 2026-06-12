export default class PaymentInstallmentType{

    constructor(config){
        this.initBasicFieldsValues(config);
    }
    initBasicFieldsValues(config){
        if(config.installment){
            this.installment=config.installment;
        }
        if(config.deferredInstallment){
            this.deferredInstallment=config.deferredInstallment;
        }
    }
}