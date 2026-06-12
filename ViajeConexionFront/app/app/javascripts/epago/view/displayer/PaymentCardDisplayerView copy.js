import DOMHelper from "../../helpers/DOMHelper";
import ObjectHelper from "../../helpers/ObjectHelper";
import CardBrandsSnippet from "../../snippet/CardBrandsSnippet";

export default class PaymentCardDisplayerView {

    constructor(config) {
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if(this.config.paymentForm){
            this.paymentForm = config.paymentForm;
            this.localeService=this.paymentForm.localeService;
        }else{
            throw Error('ErrorDisplayerView paymentForm is required in config parameter');
        }
        this.containerEl = DOMHelper.querySingleElement(
            this.paymentForm.formElement,
            this.config.selectors.container
        );
        this.cardViewContainerEl = DOMHelper.querySingleElement(
            this.paymentForm.formElement,
            this.config.selectors.cardViewContainer
        );
        this.globalWrapperEl = this.paymentForm.wrapper;

        this.elements = {};
        this.initializer();
    }
    initializer(){
        this.bindElement('cardNumberValue');
        this.bindElement('expirationDateValue');
        this.bindElement('cardHolderNameValue');
        this.bindElement('securityCodeValue');
        this.bindElement('securityCodeFrontValue');
        this.initCardBrands();
        this.bindInputElement('inputCardNumber');
        this.bindInputElement('inputExpirationDate');
        this.bindInputElement('inputSecurityCode');
        this.bindInputElement('inputCardholderName');
        this.isRetryMode = false;
    }
    bindElement(elementIdentifier){
        var element = DOMHelper.querySingleElement(
            this.cardViewContainerEl,
            this.config.selectors[elementIdentifier]
        );
        if(element){
            this.elements[elementIdentifier]=element;
        }
    }
    bindInputElement(elementIdentifier){
        var element = DOMHelper.querySingleElement(
            this.containerEl,
            this.config.selectors[elementIdentifier]
        );
        if(element){
            this.elements[elementIdentifier]=element;
        }
    }
    initCardBrands(){
        var cardBrandsContainer = DOMHelper.querySingleElement(
            this.cardViewContainerEl,
            this.config.selectors.cardBrands
        );
        if(cardBrandsContainer){
            this.cardBrands = new CardBrandsSnippet({
                el: cardBrandsContainer,
                accept: this.config.brands
            });
        }
    }
    clear(me){
        DOMHelper.removeClass(me.globalWrapperEl,'methods-mode'); // modo de respuesta en main.css
        DOMHelper.removeClass(me.globalWrapperEl,'response-mode'); // modo de respuesta en main.css
        
        me.setCardNumberValue();
        me.setCardholderNameValue();
        me.setExpirationDateValue();
        me.setSecurityCodeValue();
        me.setInputCardNumber();
        me.setInputExpirationDate();
        me.setInputSecurityCode();
        me.setInputCardholderName();
    }
    setInputCardNumber(value){
        var newValue='';
        if(value&&value.length>0){
            newValue=value;
        }
        this.elements.inputCardNumber.value = newValue;
    }
    setInputExpirationDate(value){
        var newValue='';
        if(value&&value.length>0){
            newValue=value;
        }
        this.elements.inputExpirationDate.value = newValue;
    }
    setInputSecurityCode(value){
        var newValue='';
        if(value&&value.length>0){
            newValue=value;
        }
        this.elements.inputSecurityCode.value = newValue;
    }
    setInputCardholderName(value){
        var newValue='';
        if(value&&value.length>0){
            newValue=value;
        }
        this.elements.inputCardholderName.value = newValue;
    }
    setBrands(dataBrands){
        this.brands=dataBrands;
        this.cardViewContainerEl.className='';
        this.cardBrands.refresh(this.brands);
        if(dataBrands.length==1){
            this.cardViewContainerEl.className=dataBrands[0];
        }
    }
    setCardNumberValue(value){
        var newValue='**** **** **** ****';
        if(value&&value.length>0){
            newValue=value;
        }
        DOMHelper.clearElement(this.elements.cardNumberValue);
        DOMHelper.appendNode(this.elements.cardNumberValue,newValue);
    }
    setCardholderNameValue(value){
        var newValue=this.localeService.getMessage('CARDVIEWER.INITIAL.CARDHOLDERNAME');
        if(value&&value.length>0){
            newValue=value;
        }
        DOMHelper.clearElement(this.elements.cardHolderNameValue);
        DOMHelper.appendNode(this.elements.cardHolderNameValue,newValue);
    }
    setExpirationDateValue(value){
        var newValue='••/••';
        if(value&&value.length>0){
            newValue=value;
        }
        DOMHelper.clearElement(this.elements.expirationDateValue);
        DOMHelper.appendNode(this.elements.expirationDateValue,newValue);
    }
    setSecurityCodeValue(value){
        var newValue='***';
        if(!this.isAmex()){
            newValue='****';
        }
        if(value&&value.length>0){
            newValue=value;
        }
        DOMHelper.clearElement(this.elements.securityCodeValue);
        DOMHelper.clearElement(this.elements.securityCodeFrontValue);
        DOMHelper.appendNode(this.elements.securityCodeValue,newValue);
        DOMHelper.appendNode(this.elements.securityCodeFrontValue,newValue);
    }
    isAmex(){
        if(this.brands&&this.brands.length==1&&this.brands[0]==='AMEX'){
            return true;
        }else{
            return false;
        }
    }
    setRetryMode(isRetryMode) {
        this.isRetryMode = isRetryMode;
    }
    show(){
        var me=this;
        this.clear(me);
        DOMHelper.addClass(me.globalWrapperEl, this.isRetryMode ? 'cardsretry-mode' : 'cards-mode');
    }
}
const DEFAULT_CONFIG={
    selectors:{
        container : '[epago-identifier=payment-form-container]',
        cardViewContainer: '[epago-identifier=card-viewer]',
        cardBrands: '[epago-identifier=card-brands]',
        cardNumberValue: '[epago-identifier=cardnumber-value]',
        expirationDateValue: '[epago-identifier=expirationdate-value]',
        cardHolderNameValue: '[epago-identifier=cardholdername-value]',
        securityCodeValue: '[epago-identifier=securitycode-value]',
        securityCodeFrontValue: '[epago-identifier=securitycode-front-value]',
        inputCardNumber: '[epago-identifier=card-number]',
        inputExpirationDate: '[epago-identifier=expiration-date]',
        inputSecurityCode: '[epago-identifier=security-code]',
        inputCardholderName: '[epago-identifier=cardholder-name]',
    }
}