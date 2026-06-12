import ErrorHelper from "../helpers/ErrorHelper";

export default class PaymentProductType{
    constructor(config){
        this.initBasicFieldsValues(config);
    }
    initBasicFieldsValues(config){
        if(config.name){
            this.name=config.name;
        }else{
            throw ErrorHelper.getErrorMessage('ERROR.PRODUCT.NAME-REQUIRED');
        }
        if(config.code){
            this.code=config.code;
        }
        if(config.description){
            this.description=config.description;
        }
        if(config.quantity){
            this.quantity=config.quantity;
        }
        if(config.unitAmount){
            this.unitAmount=config.unitAmount;
        }
        if(config.taxAmount){
            this.taxAmount=config.taxAmount;
        }
        if(config.amount){
            this.amount=config.amount;
        }
        if(config.sku){
            this.sku=config.sku;
        }
        if(config.category){
            this.category=config.category;
        }
        if(config.discount != null){
            this.discount=config.discount;
        }
        if(config.shipping != null){
            this.shipping=config.shipping;
        }
    }
}