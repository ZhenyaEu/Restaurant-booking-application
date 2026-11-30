import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CartService } from './cart';
import { Dish } from './dishes';

describe('CartService', () => {
  let service: CartService;
  let httpMock: HttpTestingController;
  const apiUrl = 'http://localhost:3000/api/cart';

  // Sample dish data for testing
  const mockPizza: Dish = {
    id: 1,
    name: 'Margherita Pizza',
    description: 'Classic pizza',
    price: 15,
    imageUrl: 'pizza.jpg'
  };

  const mockKhinkali: Dish = {
    id: 2,
    name: 'Khinkali',
    description: 'Georgian dumplings',
    price: 10,
    imageUrl: 'khinkali.jpg'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CartService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(CartService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    //  We check to make sure there are no pending, unprocessed HTTP requests
    httpMock.verify();
  });

  it('should be created with empty cart and closed drawer', () => {
    expect(service).toBeTruthy();
    expect(service.items()).toEqual([]);
    expect(service.totalCount()).toBe(0);
    expect(service.totalPrice()).toBe(0);
    expect(service.isOpen()).toBeFalsy();
  });

  it('should add a new dish, calculate totals, and sync with server', () => {
    service.addToCart(mockPizza);

    // We are waiting for a POST request to synchronize the shopping cart
    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.items.length).toBe(1);
    req.flush(req.request.body.items);

    expect(service.items().length).toBe(1);
    expect(service.totalCount()).toBe(1);
    expect(service.totalPrice()).toBe(15);
  });

  it('should increment quantity when adding an existing dish', () => {
    service.addToCart(mockPizza);
    httpMock.expectOne(apiUrl).flush([]);

    service.addToCart(mockPizza);
    const secondReq = httpMock.expectOne(apiUrl);
    expect(secondReq.request.body.items[0].quantity).toBe(2);
    secondReq.flush([]);

    expect(service.items().length).toBe(1);
    expect(service.totalCount()).toBe(2);
    expect(service.totalPrice()).toBe(30);
  });

  it('should update quantity and remove item when quantity drops to 0', () => {
    service.addToCart(mockPizza);
    httpMock.expectOne(apiUrl).flush([]);

    // We increase the quantity by 1 -> will become 2
    service.updateQuantity(mockPizza.id, 1);
    httpMock.expectOne(apiUrl).flush([]);
    expect(service.totalCount()).toBe(2);

    // We decrease the quantity by 2 -> will become 0, the item should be removed
    service.updateQuantity(mockPizza.id, -2);
    const deleteReq = httpMock.expectOne(apiUrl);
    expect(deleteReq.request.body.items.length).toBe(0);
    deleteReq.flush([]);

    expect(service.items().length).toBe(0);
    expect(service.totalPrice()).toBe(0);
  });

  it('should remove a specific dish via removeFromCart', () => {
    service.addToCart(mockPizza);
    httpMock.expectOne(apiUrl).flush([]);
    service.addToCart(mockKhinkali);
    httpMock.expectOne(apiUrl).flush([]);

    service.removeFromCart(mockPizza.id);
    const req = httpMock.expectOne(apiUrl);
    expect(req.request.body.items.length).toBe(1);
    expect(req.request.body.items[0].dish.id).toBe(mockKhinkali.id);
    req.flush([]);

    expect(service.items().length).toBe(1);
    expect(service.totalPrice()).toBe(10);
  });

  it('should load cart from server', () => {
    const serverResponse = [{ dish: mockKhinkali, quantity: 3 }];

    service.loadCart();

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(serverResponse);

    expect(service.items()).toEqual(serverResponse);
    expect(service.totalCount()).toBe(3);
    expect(service.totalPrice()).toBe(30);
  });

  it('should clear local cart and close drawer on clearLocalCart', () => {
    service.addToCart(mockPizza);
    httpMock.expectOne(apiUrl).flush([]);
    service.toggleCart();
    expect(service.isOpen()).toBe(true);

    service.clearLocalCart();

    expect(service.items()).toEqual([]);
    expect(service.isOpen()).toBeFalsy();
  });
});
