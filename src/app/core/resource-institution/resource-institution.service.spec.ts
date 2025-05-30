import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ResourceInstitutionService } from './resource-institution.service';
import { 
  ResourceInstitution, 
  CreateResourceInstitution, 
  ResourceInstitutionResponse,
  ResourceInstitutionListResponse 
} from './resource-institution.types';

describe('ResourceInstitutionService', () => {
  let service: ResourceInstitutionService;
  let httpMock: HttpTestingController;

  

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ResourceInstitutionService]
    });
    service = TestBed.inject(ResourceInstitutionService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get resources', () => {
    const mockResponse: ResourceInstitutionListResponse = {
      success: true,
      data: [mockResource]
    };

    service.getResources().subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('api/resources');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should create a resource', () => {
    const newResource: CreateResourceInstitution = {
      programProjectId: 'project1',
      variables: []
    };

    const mockResponse: ResourceInstitutionResponse = {
      success: true,
      data: mockResource
    };

    service.createResource(newResource).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('api/resources');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newResource);
    req.flush(mockResponse);
  });

  it('should update a resource', () => {
    const updateData = { programProjectId: 'project2' };
    const mockResponse: ResourceInstitutionResponse = {
      success: true,
      data: { ...mockResource, programProjectId: 'project2' }
    };

    service.updateResource('1', updateData).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('api/resources/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updateData);
    req.flush(mockResponse);
  });

  it('should delete a resource', () => {
    const mockResponse: ResourceInstitutionResponse = {
      success: true
    };

    service.deleteResource('1').subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('api/resources/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(mockResponse);
  });

  it('should get resource by ID', () => {
    const mockResponse: ResourceInstitutionResponse = {
      success: true,
      data: mockResource
    };

    service.getResourceById('1').subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('api/resources/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should get resources by program project', () => {
    const mockResponse: ResourceInstitutionListResponse = {
      success: true,
      data: [mockResource]
    };

    service.getResourcesByProgramProject('project1').subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('api/resources/program-project/project1');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });
});
