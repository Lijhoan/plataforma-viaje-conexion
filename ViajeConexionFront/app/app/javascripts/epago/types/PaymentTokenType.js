export default class PaymentTokenType{

    constructor(config){
        this.initBasicFieldsValues(config);
    }
    initBasicFieldsValues(config){
        if(config.identifier){
            this.identifier=config.identifier;
        }
        if(config.security){
            this.security=config.security;
        }
        if(config.bin){
            this.bin=config.bin;
        }
        if(config.lastPan){
            this.lastPan=config.lastPan;
        }
        if(config.brand){
            this.brand=config.brand;
        }
    }
}